require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const admin = require('firebase-admin');
const fs = require('fs');
const bcrypt = require('bcryptjs'); // ថែមថ្មី៖ សម្រាប់បំប្លែង Password ឲ្យមានសុវត្ថិភាព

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

// =========================================================
// API សម្រាប់ការគ្រប់គ្រងគណនី (Authentication) - ថ្មី!
// =========================================================

// ១. API សម្រាប់បង្កើតគណនី (Register)
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'សូមបំពេញឈ្មោះ និងលេខសម្ងាត់ឲ្យបានគ្រប់គ្រាន់!' });
    }

    // ឆែកមើលថាតើ Username នេះមានគេប្រើហើយឬនៅ?
    const adminsRef = db.collection('admins');
    const snapshot = await adminsRef.where('username', '==', username).get();
    
    if (!snapshot.empty) {
      return res.status(400).json({ error: 'ឈ្មោះអ្នកប្រើប្រាស់នេះមានរួចហើយ! សូមជ្រើសរើសឈ្មោះផ្សេង។' });
    }

    // បំប្លែង (Hash) Password ឲ្យមានសុវត្ថិភាព មុននឹងរក្សាទុកក្នុង Database
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // រក្សាទុកចូល Firebase Collection: 'admins'
    await adminsRef.add({
      username: username,
      password: hashedPassword, // រក្សាទុកលេខកូដដែលបំប្លែងរួច
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(201).json({ message: 'បង្កើតគណនីបានជោគជ័យ!' });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({ error: 'មានបញ្ហាក្នុងការបង្កើតគណនី!' });
  }
});

// ២. API សម្រាប់ចូលគណនី (Login)
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'សូមបំពេញឈ្មោះ និងលេខសម្ងាត់!' });
    }

    // ស្វែងរកគណនីតាម Username
    const adminsRef = db.collection('admins');
    const snapshot = await adminsRef.where('username', '==', username).get();

    if (snapshot.empty) {
      return res.status(401).json({ error: 'មិនមានឈ្មោះអ្នកប្រើប្រាស់នេះទេ!' });
    }

    // យកទិន្នន័យគណនីដែលរកឃើញមកពិនិត្យ
    let adminData;
    snapshot.forEach(doc => { adminData = { id: doc.id, ...doc.data() }; });

    // ផ្ទៀងផ្ទាត់ Password ដែលវាយបញ្ចូល ជាមួយ Password ក្នុង Database
    const isMatch = await bcrypt.compare(password, adminData.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'លេខសម្ងាត់មិនត្រឹមត្រូវទេ!' });
    }

    // បើត្រូវទាំងអស់ អនុញ្ញាតឲ្យ Login ជោគជ័យ
    res.status(200).json({ 
      message: 'ចូលគណនីបានជោគជ័យ!', 
      user: { id: adminData.id, username: adminData.username } 
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ error: 'មានបញ្ហាក្នុងការចូលគណនី!' });
  }
});


// =========================================================
// API សម្រាប់ការគ្រប់គ្រងទំនិញ (Products) - ទុកដូចដើម
// =========================================================

app.post('/api/products', upload.fields([
  { name: 'mainImage', maxCount: 1 }, 
  { name: 'detailImages', maxCount: 10 }
]), async (req, res) => {
  try {
    const { name, price, currency, description, status } = req.body;
    
    let mainImageUrl = '';
    let detailImageUrls = [];

    if (req.files && req.files['mainImage']) {
      const file = req.files['mainImage'][0];
      const result = await cloudinary.uploader.upload(file.path, { folder: 'products' });
      mainImageUrl = result.secure_url;
      fs.unlinkSync(file.path); 
    }

    if (req.files && req.files['detailImages']) {
      for (const file of req.files['detailImages']) {
        const result = await cloudinary.uploader.upload(file.path, { folder: 'products' });
        detailImageUrls.push(result.secure_url);
        fs.unlinkSync(file.path);
      }
    }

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

app.get('/api/products', async (req, res) => {
  try {
    const snapshot = await db.collection('products').get();
    let products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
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

    const updateData = {
      name,
      price: Number(price),
      currency: currency || 'KHR',
      description: description || '',
      status: status || 'មានស្តុក',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    if (req.files && req.files['mainImage']) {
      const file = req.files['mainImage'][0];
      const result = await cloudinary.uploader.upload(file.path, { folder: 'products' });
      updateData.mainImage = result.secure_url;
      fs.unlinkSync(file.path); 
      
      if (oldData.mainImage) {
        const publicId = oldData.mainImage.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(`products/${publicId}`).catch(console.error);
      }
    } else {
      updateData.mainImage = existingMainImage || oldData.mainImage;
    }

    let detailImageUrls = [];
    let retainedDetailImages = [];
    
    if (existingDetailImages) {
      retainedDetailImages = JSON.parse(existingDetailImages);
      detailImageUrls = [...retainedDetailImages];
    }

    const imagesToDelete = (oldData.detailImages || []).filter(img => !retainedDetailImages.includes(img));
    for (const imgUrl of imagesToDelete) {
      const publicId = imgUrl.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(`products/${publicId}`).catch(console.error);
    }

    if (req.files && req.files['detailImages']) {
      for (const file of req.files['detailImages']) {
        const result = await cloudinary.uploader.upload(file.path, { folder: 'products' });
        detailImageUrls.push(result.secure_url);
        fs.unlinkSync(file.path);
      }
    }
    
    updateData.detailImages = detailImageUrls;

    await productRef.update(updateData);

    res.status(200).json({ message: 'កែប្រែទំនិញបានជោគជ័យ!' });
  } catch (error) {
    console.error('Backend Error on PUT:', error);
    res.status(500).json({ error: 'មានបញ្ហាក្នុងការកែប្រែទិន្នន័យ' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const productRef = db.collection('products').doc(id);
    const doc = await productRef.get();
    
    if (!doc.exists) { 
      return res.status(404).json({ error: 'មិនរកឃើញទំនិញ' }); 
    }
    
    const productData = doc.data();

    await productRef.delete();

    if (productData.mainImage) {
        const publicId = productData.mainImage.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(`products/${publicId}`).catch(console.error);
    }
    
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