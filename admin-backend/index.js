require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const admin = require('firebase-admin');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// ១. កំណត់ Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// ២. កំណត់ Firebase Admin តាមរយៈ .env យ៉ាងមានសុវត្ថិភាព
let privateKey = process.env.FIREBASE_PRIVATE_KEY;

if (privateKey) {
  // សម្អាតសញ្ញា " ខាងដើមនិងចុង (បើមាន) ហើយបំប្លែង \n ទៅជាការចុះបន្ទាត់ពិតប្រាកដ
  privateKey = privateKey.replace(/^"|"$/g, '').replace(/\\n/g, '\n');
}

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: privateKey,
  })
});
const db = admin.firestore();

// ៣. កំណត់ Multer សម្រាប់ទទួល File
const upload = multer({ dest: 'uploads/' });

// ---------------------------------------------------------
// ៤. API សម្រាប់បញ្ជូលទំនិញថ្មី (POST)
// ---------------------------------------------------------
app.post('/api/products', upload.fields([
  { name: 'mainImage', maxCount: 1 }, 
  { name: 'detailImages', maxCount: 10 }
]), async (req, res) => {
  try {
    const { name, price, currency, description, status } = req.body;
    
    let mainImageUrl = '';
    let detailImageUrls = [];

    // បើមានរូប Profile បញ្ចូលទៅ Cloudinary
    if (req.files && req.files['mainImage']) {
      const file = req.files['mainImage'][0];
      const result = await cloudinary.uploader.upload(file.path, { folder: 'products' });
      mainImageUrl = result.secure_url;
      fs.unlinkSync(file.path); 
    }

    // បើមានរូប Detail បញ្ចូលទៅ Cloudinary ម្តងមួយៗ
    if (req.files && req.files['detailImages']) {
      for (const file of req.files['detailImages']) {
        const result = await cloudinary.uploader.upload(file.path, { folder: 'products' });
        detailImageUrls.push(result.secure_url);
        fs.unlinkSync(file.path);
      }
    }

    // រក្សាទុកទិន្នន័យចូល Firebase
    const productRef = db.collection('products').doc();
    await productRef.set({
      id: productRef.id,
      name,
      price: Number(price),
      currency: currency || 'KHR',
      description: description || '',
      status: status || 'មានស្តុក',
      mainImage: mainImageUrl,
      detailImages: detailImageUrls,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(201).json({ message: 'បញ្ចូលទំនិញបានជោគជ័យ!' });
  } catch (error) {
    console.error('Backend Error on POST:', error);
    res.status(500).json({ error: 'មានបញ្ហាក្នុងការបញ្ចូលទិន្នន័យ សូមពិនិត្យមើលកូដ Backend' });
  }
});

// ---------------------------------------------------------
// ៥. API សម្រាប់ទាញយកបញ្ជីទំនិញទាំងអស់ (GET - អាប់ដេតថ្មី)
// ---------------------------------------------------------
app.get('/api/products', async (req, res) => {
  try {
    const snapshot = await db.collection('products').get();
    let products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // តម្រៀបទិន្នន័យ (ទំនិញថ្មីមកមុន) ដោយប្រើ JavaScript
    products.sort((a, b) => {
      const dateA = a.createdAt ? a.createdAt.toDate() : new Date(0);
      const dateB = b.createdAt ? b.createdAt.toDate() : new Date(0);
      return dateB - dateA; 
    });

    res.status(200).json(products);
  } catch (error) {
    console.error('Backend Error on GET:', error);
    res.status(500).json({ error: 'មានបញ្ហាក្នុងការទាញយកទិន្នន័យ' });
  }
});

// ---------------------------------------------------------
// ៦. API សម្រាប់អាប់ដេតស្ថានភាពទំនិញ (PATCH)
// ---------------------------------------------------------
app.patch('/api/products/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await db.collection('products').doc(id).update({ status });
    res.status(200).json({ message: 'កែប្រែស្ថានភាពបានជោគជ័យ' });
  } catch (error) {
    res.status(500).json({ error: 'មានបញ្ហាក្នុងការកែប្រែស្ថានភាព' });
  }
});

// ---------------------------------------------------------
// ៧. API សម្រាប់កែប្រែទំនិញ (PUT - អាប់ដេតថ្មី)
// ---------------------------------------------------------
app.put('/api/products/:id', upload.fields([
  { name: 'mainImage', maxCount: 1 }, 
  { name: 'detailImages', maxCount: 10 }
]), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, currency, description, status, existingMainImage, existingDetailImages } = req.body;
    
    const productRef = db.collection('products').doc(id);
    const doc = await productRef.get();
    
    if (!doc.exists) {
      return res.status(404).json({ error: 'រកមិនឃើញទំនិញនេះទេ' });
    }
    const oldData = doc.data();

    // រៀបចំទិន្នន័យសម្រាប់អាប់ដេត
    const updateData = {
      name,
      price: Number(price),
      currency: currency || 'KHR',
      description: description || '',
      status: status || 'មានស្តុក',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    // --- ១. គ្រប់គ្រងរូបភាព Main ---
    if (req.files && req.files['mainImage']) {
      // បើមានរើសរូបថ្មី -> Upload រូបថ្មី
      const file = req.files['mainImage'][0];
      const result = await cloudinary.uploader.upload(file.path, { folder: 'products' });
      updateData.mainImage = result.secure_url;
      fs.unlinkSync(file.path); 
      
      // លុបរូបចាស់ចេញពី Cloudinary
      if (oldData.mainImage) {
        const publicId = oldData.mainImage.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(`products/${publicId}`).catch(console.error);
      }
    } else {
      // ប្រើរូបចាស់
      updateData.mainImage = existingMainImage || oldData.mainImage;
    }

    // --- ២. គ្រប់គ្រងរូបភាព Detail ---
    let detailImageUrls = [];
    let retainedDetailImages = [];
    
    if (existingDetailImages) {
      retainedDetailImages = JSON.parse(existingDetailImages);
      detailImageUrls = [...retainedDetailImages];
    }

    // លុបរូបចាស់ដែលត្រូវបានលុបចេញពី Gallery ចេញពី Cloudinary 
    const imagesToDelete = (oldData.detailImages || []).filter(img => !retainedDetailImages.includes(img));
    for (const imgUrl of imagesToDelete) {
      const publicId = imgUrl.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(`products/${publicId}`).catch(console.error);
    }

    // Upload រូប Detail ថ្មីៗបន្ថែម
    if (req.files && req.files['detailImages']) {
      for (const file of req.files['detailImages']) {
        const result = await cloudinary.uploader.upload(file.path, { folder: 'products' });
        detailImageUrls.push(result.secure_url);
        fs.unlinkSync(file.path);
      }
    }
    
    updateData.detailImages = detailImageUrls;

    // Save ចូល Firebase
    await productRef.update(updateData);

    res.status(200).json({ message: 'កែប្រែទំនិញបានជោគជ័យ!' });
  } catch (error) {
    console.error('Backend Error on PUT:', error);
    res.status(500).json({ error: 'មានបញ្ហាក្នុងការកែប្រែទិន្នន័យ' });
  }
});

// ---------------------------------------------------------
// ៨. API សម្រាប់លុបទំនិញ (DELETE - អាប់ដេតថ្មី Smart Delete)
// ---------------------------------------------------------
app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const productRef = db.collection('products').doc(id);
    const doc = await productRef.get();
    
    if (!doc.exists) { 
      return res.status(404).json({ error: 'មិនរកឃើញទំនិញ' }); 
    }
    
    const productData = doc.data();

    // ១. លុបទិន្នន័យពី Firestore សិន
    await productRef.delete();

    // ២. លុបរូប Main ពី Cloudinary
    if (productData.mainImage) {
        const publicId = productData.mainImage.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(`products/${publicId}`).catch(console.error);
    }
    
    // ៣. លុបរូប Detail ទាំងអស់ពី Cloudinary
    if (productData.detailImages && productData.detailImages.length > 0) {
        for (const imgUrl of productData.detailImages) {
            const publicId = imgUrl.split('/').pop().split('.')[0];
            await cloudinary.uploader.destroy(`products/${publicId}`).catch(console.error);
        }
    }

    res.status(200).json({ message: 'លុបទំនិញបានជោគជ័យ!' });
  } catch (error) {
    console.error('Backend Error on DELETE:', error);
    res.status(500).json({ error: 'មានបញ្ហាក្នុងការលុបទិន្នន័យ' });
  }
});

// ---------------------------------------------------------
// ដំណើរការ Server
// ---------------------------------------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend កំពុងដំណើរការលើ Port ${PORT}`));