<template>
  <Auth v-if="!isAuthenticated" @login-success="onLoginSuccess" />

  <div v-else class="flex h-screen bg-[#F8FAFC] font-khmer text-slate-800">
    
    <aside class="w-[280px] bg-white border-r border-slate-100 hidden md:flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 relative">
      <div class="p-8 pb-6 flex flex-col gap-4">
        <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-indigo-200">
            A
            </div>
            <div>
            <h1 class="text-xl font-bold text-slate-800 leading-tight">Admin</h1>
            <p class="text-xs text-slate-400 font-medium tracking-wider">PORTAL</p>
            </div>
        </div>
        <button @click="logout" class="mt-2 flex items-center justify-center gap-2 w-full py-2 bg-rose-50 text-rose-600 rounded-xl text-sm font-bold hover:bg-rose-100 transition-colors shadow-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            ចាកចេញពីគណនី
        </button>
      </div>
      <div class="px-6 flex-1 overflow-y-auto mt-4">
        <p class="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4 pl-2">Menu</p>
        <nav class="space-y-2">
          
          <a href="#" @click.prevent="showAddPage" 
             :class="isAddOrEditPage ? 'bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-100/50' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'"
             class="flex items-center gap-3 px-4 py-3.5 rounded-2xl font-semibold transition-all">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"></path></svg>
            {{ editingId ? 'កំពុងកែប្រែទំនិញ' : 'បញ្ចូលទំនិញថ្មី' }}
          </a>

          <a href="#" @click.prevent="currentPage = 'list'" 
             :class="currentPage === 'list' ? 'bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-100/50' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'"
             class="flex items-center gap-3 px-4 py-3.5 rounded-2xl font-semibold transition-all">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg>
            បញ្ជីទំនិញ
          </a>
          
        </nav>
      </div>
    </aside>

    <main class="flex-1 overflow-y-auto pb-28 md:pb-12 relative px-4 md:px-8 pt-8">
      
      <header class="md:hidden flex items-center justify-between mb-6 px-2 sticky top-0 bg-[#F8FAFC] z-10 py-2">
        <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md">A</div>
            <h1 class="text-xl font-bold text-slate-800">Admin</h1>
        </div>
        <button @click="logout" class="p-2.5 bg-rose-50 text-rose-600 rounded-xl font-bold hover:bg-rose-100 transition-colors shadow-sm">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
        </button>
      </header>

      <div class="max-w-6xl mx-auto">
        
        <div v-if="currentPage === 'add'" class="max-w-4xl mx-auto bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-50 p-6 md:p-12 relative overflow-hidden animate-fade-in">
          
          <div class="mb-10 relative z-10 flex justify-between items-start">
            <div>
              <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight">{{ editingId ? 'កែប្រែទំនិញ' : 'បន្ថែមទំនិញថ្មី' }}</h2>
              <p class="text-slate-500 mt-2 text-sm md:text-base">{{ editingId ? 'លោកគ្រូអាចកែប្រែព័ត៌មាន និងរូបភាពទំនិញខាងក្រោម។' : 'សូមបំពេញព័ត៌មាន និងបញ្ចូលរូបភាពទំនិញឲ្យបានត្រឹមត្រូវ។' }}</p>
            </div>
            <button v-if="editingId" @click="cancelEdit" class="px-4 py-2 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 text-sm font-bold transition-all border border-slate-200 shadow-sm">
              បោះបង់ការកែប្រែ
            </button>
          </div>
          
          <form @submit.prevent="submitProduct" class="space-y-8 relative z-10">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2.5">ឈ្មោះទំនិញ <span class="text-rose-500">*</span></label>
              <input type="text" v-model="product.name" required 
                     class="w-full px-5 py-4 bg-slate-50 border border-slate-200/60 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white outline-none transition-all text-slate-800 placeholder-slate-400 font-medium" 
                     placeholder="ឧ. Dell XPS 15 2024..." />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-2.5">តម្លៃទំនិញ <span class="text-rose-500">*</span></label>
                <div class="flex flex-col xl:flex-row gap-3">
                  <div class="flex p-1.5 bg-slate-100 rounded-2xl shrink-0 h-14">
                    <button type="button" @click="currency = 'KHR'" :class="currency === 'KHR' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'" class="px-4 text-sm font-bold rounded-xl transition-all">៛ រៀល</button>
                    <button type="button" @click="currency = 'USD'" :class="currency === 'USD' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'" class="px-4 text-sm font-bold rounded-xl transition-all">$ ដុល្លារ</button>
                  </div>
                  <div class="relative w-full">
                    <div class="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                      <span class="text-slate-400 font-bold text-lg">{{ currency === 'KHR' ? '៛' : '$' }}</span>
                    </div>
                    <input type="number" v-model="product.price" required step="any" class="w-full h-14 pl-12 pr-5 bg-slate-50 border border-slate-200/60 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white outline-none transition-all text-slate-800 font-bold text-lg placeholder-slate-300" placeholder="0.00" />
                  </div>
                </div>
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 mb-2.5">ស្ថានភាព <span class="text-rose-500">*</span></label>
                <div class="flex p-1.5 bg-slate-100 rounded-2xl h-14">
                  <button type="button" @click="product.status = 'មានស្តុក'" :class="product.status === 'មានស្តុក' ? 'bg-white text-emerald-600 shadow-sm border border-emerald-100' : 'text-slate-500 hover:text-slate-700'" class="flex-1 flex items-center justify-center gap-2 text-sm font-bold rounded-xl transition-all">
                    <span v-if="product.status === 'មានស្តុក'" class="w-2 h-2 rounded-full bg-emerald-500"></span>មានស្តុក
                  </button>
                  <button type="button" @click="product.status = 'អស់ស្តុក'" :class="product.status === 'អស់ស្តុក' ? 'bg-white text-rose-600 shadow-sm border border-rose-100' : 'text-slate-500 hover:text-slate-700'" class="flex-1 flex items-center justify-center gap-2 text-sm font-bold rounded-xl transition-all">
                    <span v-if="product.status === 'អស់ស្តុក'" class="w-2 h-2 rounded-full bg-rose-500"></span>អស់ស្តុក
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-bold text-slate-700 mb-2.5">ការពិពណ៌នាលម្អិត</label>
              <textarea v-model="product.description" rows="4" class="w-full px-5 py-4 bg-slate-50 border border-slate-200/60 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white outline-none transition-all text-slate-800 placeholder-slate-400 resize-none font-medium leading-relaxed" placeholder="បញ្ចូលលក្ខណៈពិសេសរបស់ទំនិញ..."></textarea>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-slate-100">
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-2.5">រូបភាព Profile <span class="text-rose-500">*</span></label>
                <div v-if="!mainImagePreview" @click="triggerMainFile" class="flex flex-col items-center justify-center h-56 border-2 border-slate-200 border-dashed rounded-3xl hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer group">
                  <div class="w-14 h-14 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg></div>
                  <span class="text-sm font-bold text-indigo-600">ជ្រើសរើសរូប ១ សន្លឹក</span>
                  <span class="text-xs text-slate-400 mt-1">សម្រាប់បង្ហាញជា Cover</span>
                </div>
                <div v-else class="relative h-56 p-2 border border-slate-200 rounded-3xl bg-slate-50 group">
                  <img :src="mainImagePreview" class="w-full h-full object-cover rounded-2xl shadow-sm" />
                  <button type="button" @click.stop="removeMainImage" class="absolute top-4 right-4 bg-white/90 backdrop-blur text-rose-600 p-2 rounded-xl shadow-sm hover:bg-rose-50 hover:scale-105 transition-all"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                </div>
                <input ref="mainFileInput" type="file" class="hidden" @change="handleMainUpload" accept="image/*" :required="!editingId && !mainImagePreview">
              </div>

              <div>
                <label class="block text-sm font-bold text-slate-700 mb-2.5">រូបភាពលម្អិត <span class="text-slate-400 font-normal">(អាចជ្រើសរើសបានច្រើន)</span></label>
                <div class="h-56 overflow-y-auto bg-slate-50 border border-slate-200/60 rounded-3xl p-3 custom-scroll">
                  <div class="grid grid-cols-2 gap-3">
                    <div @click="triggerDetailFile" class="flex flex-col items-center justify-center aspect-square border-2 border-slate-200 border-dashed rounded-2xl hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer">
                      <svg class="w-8 h-8 text-indigo-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                      <span class="text-xs font-bold text-slate-500">បន្ថែមរូប</span>
                    </div>
                    <div v-for="(preview, index) in detailImagePreviews" :key="index" class="relative aspect-square group">
                      <img :src="preview" class="w-full h-full object-cover rounded-2xl shadow-sm border border-slate-100" />
                      <button type="button" @click.stop="removeDetailImage(index)" class="absolute top-2 right-2 bg-white/90 text-rose-600 p-1.5 rounded-lg shadow-sm hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                    </div>
                  </div>
                </div>
                <input ref="detailFileInput" type="file" multiple class="hidden" @change="handleDetailUpload" accept="image/*">
              </div>
            </div>

            <div class="pt-8">
              <button type="submit" :disabled="isLoading" class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-[0_8px_20px_rgba(79,70,229,0.25)] hover:shadow-[0_12px_25px_rgba(79,70,229,0.35)] flex justify-center items-center gap-3 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed">
                <svg v-if="isLoading" class="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                <span class="text-lg tracking-wide">{{ isLoading ? 'កំពុងរក្សាទុក...' : (editingId ? 'រក្សាទុកការកែប្រែ' : 'រក្សាទុកទិន្នន័យទំនិញ') }}</span>
              </button>
            </div>
          </form>

          <div v-if="message" :class="isSuccess ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'" class="mt-6 p-4 border rounded-2xl flex items-center gap-3 font-bold text-sm transition-all animate-fade-in shadow-sm">
            {{ message }}
          </div>
        </div>

        <div v-else-if="currentPage === 'list'" class="animate-fade-in">
          <ProductList @edit="startEdit" />
        </div>

      </div>
    </main>
    
    <div class="md:hidden fixed bottom-6 left-4 right-4 z-50 pointer-events-none">
      <nav class="bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl border border-slate-100 p-2 flex justify-around items-center pointer-events-auto">
        <button @click="showAddPage" :class="isAddOrEditPage ? 'text-indigo-600' : 'text-slate-400'" class="p-3 transition-colors relative">
           <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
           <span v-if="editingId" class="absolute top-1 right-1 flex h-3 w-3"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span><span class="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span></span>
        </button>
        <button @click="currentPage = 'list'" :class="currentPage === 'list' ? 'text-indigo-600' : 'text-slate-400'" class="p-3 transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg>
        </button>
      </nav>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import axios from 'axios';
import Auth from './components/Auth.vue';
import ProductList from './components/ProductList.vue';

// --- ការគ្រប់គ្រង Authentication (Login/Logout) ---
const isAuthenticated = ref(false); 

// នៅពេល Component Auth បញ្ជូនសញ្ញាថា Login ជោគជ័យ
const onLoginSuccess = (userData) => {
    isAuthenticated.value = true;
    localStorage.setItem('admin_auth', 'true');
};

const logout = () => {
    if(confirm('តើលោកគ្រូពិតជាចង់ចាកចេញពីគណនីមែនទេ?')) {
        isAuthenticated.value = false;
        localStorage.removeItem('admin_auth');
        // Reset state ទៅដើមវិញ
        currentPage.value = 'add';
        resetForm();
    }
}

// ឆែកមើលពេលបើក Web ថាតើធ្លាប់ Login ហើយឬនៅ
onMounted(() => {
    if (localStorage.getItem('admin_auth') === 'true') {
        isAuthenticated.value = true;
    }
});


// --- ការគ្រប់គ្រង Page និង Form ---
const currentPage = ref('add'); 
const editingId = ref(null); 
const isAddOrEditPage = computed(() => currentPage.value === 'add' || editingId.value !== null);

const product = reactive({ name: '', price: '', description: '', status: 'មានស្តុក' });
const currency = ref('KHR'); 
const isLoading = ref(false);
const message = ref('');
const isSuccess = ref(true);

const mainImageFile = ref(null);
const mainImagePreview = ref(null);
const mainFileInput = ref(null);

const detailImageFiles = ref([]);
const detailImagePreviews = ref([]);
const detailFileInput = ref(null);

const resetForm = () => {
  product.name = ''; product.price = ''; product.description = ''; product.status = 'មានស្តុក';
  currency.value = 'KHR';
  removeMainImage();
  detailImageFiles.value = [];
  detailImagePreviews.value = [];
  editingId.value = null; 
};

const showAddPage = () => {
    resetForm();
    currentPage.value = 'add';
}

const cancelEdit = () => {
  resetForm();
  currentPage.value = 'list'; 
};

const startEdit = (productData) => {
  editingId.value = productData.id;
  product.name = productData.name;
  product.price = productData.price;
  product.description = productData.description || '';
  product.status = productData.status || 'មានស្តុក';
  currency.value = productData.currency || 'KHR';
  
  mainImagePreview.value = productData.mainImage;
  detailImagePreviews.value = productData.detailImages ? [...productData.detailImages] : [];
  
  mainImageFile.value = null;
  detailImageFiles.value = [];
  
  currentPage.value = 'add'; 
};

// --- ការ Upload រូបភាព ---
const triggerMainFile = () => mainFileInput.value.click();
const handleMainUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    mainImageFile.value = file;
    const reader = new FileReader();
    reader.onload = (e) => mainImagePreview.value = e.target.result;
    reader.readAsDataURL(file);
  }
};
const removeMainImage = () => {
  mainImageFile.value = null;
  mainImagePreview.value = null;
  if (mainFileInput.value) mainFileInput.value.value = '';
};

const triggerDetailFile = () => detailFileInput.value.click();
const handleDetailUpload = (event) => {
  const files = Array.from(event.target.files);
  files.forEach(file => {
    detailImageFiles.value.push(file);
    const reader = new FileReader();
    reader.onload = (e) => detailImagePreviews.value.push(e.target.result);
    reader.readAsDataURL(file);
  });
  if (detailFileInput.value) detailFileInput.value.value = '';
};
const removeDetailImage = (index) => {
  if (editingId.value && !detailImagePreviews.value[index].startsWith('data:image')) {
      detailImagePreviews.value.splice(index, 1);
  } else {
      detailImageFiles.value.splice(index, 1);
      detailImagePreviews.value.splice(index, 1);
  }
};

// --- ការបញ្ជូនទិន្នន័យ (លុប localhost ចេញហើយ) ---
const submitProduct = async () => {
  isLoading.value = true;
  message.value = '';

  const formData = new FormData();
  formData.append('name', product.name);
  formData.append('price', product.price);
  formData.append('currency', currency.value);
  formData.append('description', product.description);
  formData.append('status', product.status);
  
  if (mainImageFile.value) {
      formData.append('mainImage', mainImageFile.value);
  } else if (editingId.value && mainImagePreview.value) {
      formData.append('existingMainImage', mainImagePreview.value);
  }
  
  detailImageFiles.value.forEach(file => formData.append('detailImages', file));

  if (editingId.value) {
      const existingDetails = detailImagePreviews.value.filter(p => p && !p.startsWith('data:image'));
      formData.append('existingDetailImages', JSON.stringify(existingDetails));
  }

  try {
    let response;
    // ប្រើ Relative URL (/api/...)
    if (editingId.value) {
        response = await axios.put(`/api/products/${editingId.value}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
    } else {
        response = await axios.post('/api/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
    }
    
    isSuccess.value = true;
    message.value = response.data.message || (editingId.value ? 'កែប្រែទំនិញបានជោគជ័យ!' : 'បញ្ចូលទំនិញបានជោគជ័យ!');
    
    setTimeout(() => { 
      message.value = ''; 
      resetForm();
      currentPage.value = 'list'; 
    }, 1500);

  } catch (error) {
    console.error(error);
    isSuccess.value = false;
    message.value = 'មានបញ្ហាក្នុងការរក្សាទុកទិន្នន័យ! សូមពិនិត្យមើលសេវាអ៊ីនធឺណិត។';
  } finally {
    isLoading.value = false;
  }
};
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..900;1,100..900&display=swap');

.font-khmer { font-family: 'Kantumruy Pro', sans-serif; }
.custom-scroll::-webkit-scrollbar { width: 6px; }
.custom-scroll::-webkit-scrollbar-track { background: transparent; }
.custom-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
.custom-scroll::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
.animate-fade-in { animation: fadeIn 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>