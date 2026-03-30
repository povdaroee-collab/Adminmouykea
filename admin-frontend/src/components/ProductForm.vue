<template>
  <div class="max-w-4xl mx-auto bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-50 p-6 md:p-12 relative overflow-hidden">
    
    <div class="mb-10 relative z-10 flex justify-between items-start">
      <div>
        <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight">{{ isEditing ? 'កែប្រែទំនិញ' : 'បន្ថែមទំនិញថ្មី' }}</h2>
        <p class="text-slate-500 mt-2 text-sm md:text-base">{{ isEditing ? 'លោកគ្រូអាចកែប្រែព័ត៌មាន និងរូបភាពទំនិញខាងក្រោម។' : 'សូមបំពេញព័ត៌មាន និងបញ្ចូលរូបភាពទំនិញឲ្យបានត្រឹមត្រូវ។' }}</p>
      </div>
       <button v-if="isEditing" @click="cancelEdit" class="px-4 py-2 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 text-sm font-bold transition-all">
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

      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-slate-100 relative">
         <div v-if="isImageLoading" class="absolute inset-0 bg-white/70 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-3">
             <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
             <p class="text-sm font-bold text-indigo-700">កំពុងទាញយករូបភាព...</p>
         </div>

        <div>
          <label class="block text-sm font-bold text-slate-700 mb-2.5">រូបភាព Profile <span class="text-rose-500">*</span></label>
          <div v-if="!mainImagePreview" @click="triggerMainFile" class="flex flex-col items-center justify-center h-56 border-2 border-slate-200 border-dashed rounded-3xl hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer group">
            <div class="w-14 h-14 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg></div>
            <span class="text-sm font-bold text-indigo-600">ជ្រើសរើសរូប ១ សន្លឹក</span>
            <span class="text-xs text-slate-400 mt-1">សម្រាប់បង្ហាញជា Cover</span>
          </div>
          <div v-else class="relative h-56 p-2 border border-slate-200 rounded-3xl bg-slate-50 group">
            <img :src="mainImagePreview" class="w-full h-full object-cover rounded-2xl" />
            <button type="button" @click.stop="removeMainImage" class="absolute top-4 right-4 bg-white/90 backdrop-blur text-rose-600 p-2 rounded-xl shadow-sm hover:bg-rose-50 hover:scale-105 transition-all"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"></path></svg></button>
          </div>
          <input ref="mainFileInput" type="file" class="hidden" @change="handleMainUpload" accept="image/*" :required="!isEditing && !mainImagePreview">
        </div>

        <div>
          <label class="block text-sm font-bold text-slate-700 mb-2.5">រូបភាពលម្អិត <span class="text-slate-400 font-normal">(អាចជ្រើសរើសបានច្រើន)</span></label>
          <div class="h-56 overflow-y-auto bg-slate-50 border border-slate-200/60 rounded-3xl p-3 custom-scroll">
            <div class="grid grid-cols-2 gap-3">
              <div @click="triggerDetailFile" class="flex flex-col items-center justify-center aspect-square border-2 border-slate-200 border-dashed rounded-2xl hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer overflow-hidden text-center p-2">
                <svg class="w-8 h-8 text-indigo-400 mb-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                <span class="text-xs font-bold text-slate-500">{{ isEditing ? 'បន្ថែម ឬប្តូររូប' : 'បន្ថែមរូប' }}</span>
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
        <button type="submit" :disabled="isLoading || isImageLoading" class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-[0_8px_20px_rgba(79,70,229,0.25)] flex justify-center items-center gap-3 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed">
          <svg v-if="isLoading" class="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <span class="text-lg tracking-wide">{{ isLoading ? 'កំពុងរក្សាទុក...' : (isEditing ? 'រក្សាទុកការកែប្រែ' : 'រក្សាទុកទិន្នន័យទំនិញ') }}</span>
        </button>
      </div>
    </form>

    <div v-if="message" :class="isSuccess ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'" class="mt-6 p-4 border rounded-2xl flex items-center gap-3 font-bold text-sm transition-all animate-fade-in">
        <svg v-if="isSuccess" class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>
        <svg v-else class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"></path></svg>
        {{ message }}
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, computed, onMounted } from 'vue';
import axios from 'axios';

// props ដើម្បីទទួលទិន្នន័យពេលកែប្រែ
const props = defineProps({
    productToEdit: {
        type: Object,
        default: null
    }
});

// emits ដើម្បីជូនដំណឹងពេលរក្សាទុកជោគជ័យ ឬបោះបង់
const emit = defineEmits(['success', 'cancel']);

// ឆែកថាតើកំពុងកែប្រែឬទេ
const isEditing = computed(() => !!props.productToEdit);
const isImageLoading = ref(false); // សម្រាប់បង្ហាញ loading ពេលទាញយករូបភាពមកកែប្រែ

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

// -- មុខងារ Populate Form ពេលមាន productToEdit --
const populateForm = async (data) => {
    if (!data) return;
    
    isImageLoading.value = true;
    product.name = data.name;
    product.price = data.price;
    product.description = data.description || '';
    product.status = data.status || 'មានស្តុក';
    currency.value = data.currency || 'KHR';
    
    // ដាក់រូប Main Preview (ប្រើ link ផ្ទាល់ពី Backend)
    mainImagePreview.value = data.mainImage;
    
    // ដាក់រូប Detail Preview (ប្រើ links ផ្ទាល់ពី Backend)
    detailImagePreviews.value = data.detailImages || [];
    
    // សម្អាត File objects ព្រោះយើងមិនទាន់បានរើសរូបថ្មី
    mainImageFile.value = null;
    detailImageFiles.value = [];
    
    isImageLoading.value = false;
};

// watch props.productToEdit ដើម្បីpopulate form ពេលវាប្រែប្រួល
watch(() => props.productToEdit, (newVal) => {
    if (newVal) {
        populateForm(newVal);
    } else {
        resetForm(); // បើ null ឲ្យសម្អាត form ដើម្បីបន្ថែមថ្មី
    }
}, { immediate: true }); // optimize: running immediately to populate data on initial load if present

const resetForm = () => {
    product.name = ''; product.price = ''; product.description = ''; product.status = 'មានស្តុក';
    currency.value = 'KHR';
    removeMainImage();
    detailImageFiles.value = [];
    detailImagePreviews.value = [];
}

const cancelEdit = () => {
    emit('cancel'); // ជូនដំណឹងទៅ App.vue ថាបោះបង់ការកែប្រែ
}

// --- មុខងារគ្រប់គ្រងរូបភាព (មិនប្រែប្រួល) ---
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
  // បើសិនជាកំពុងកែប្រែ ហើយរូបដែលលុបជារូបដែលមកពី Backend
  if (isEditing.value && index >= detailImageFiles.value.length) {
      // យើងគ្រាន់តែលុបវាចេញពី Preview គឺ Backend នឹងសម្គាល់ថារូបនេះត្រូវបានលុប
      detailImagePreviews.value.splice(index, 1);
  } else {
      // បើជារូបទើបនឹងបន្ថែមថ្មី
      detailImageFiles.value.splice(index, 1);
      detailImagePreviews.value.splice(index, 1);
  }
};

// --- មុខងារ Submit (វៃឆ្លាត៖ ស្គាល់បន្ថែមថ្មី ឬកែប្រែ) ---
const submitProduct = async () => {
  isLoading.value = true;
  message.value = '';

  const formData = new FormData();
  formData.append('name', product.name);
  formData.append('price', product.price);
  formData.append('currency', currency.value);
  formData.append('description', product.description);
  formData.append('status', product.status);
  
  // បញ្ចូលរូប Main (បើមានរើសថ្មី)
  if (mainImageFile.value) {
    formData.append('mainImage', mainImageFile.value);
  } else if (isEditing.value) {
    // បើកែប្រែ តែមិនរើសរូបថ្មី ជូនដំណឹង Backend ឲ្យរករូបចាស់
    formData.append('existingMainImage', props.productToEdit.mainImage);
  }
  
  // បញ្ចូលរូប Detail (រូបដែលទើបនឹងបន្ថែមថ្មី)
  detailImageFiles.value.forEach(file => {
    formData.append('detailImages', file);
  });
  
  if (isEditing.value) {
      // ជូនដំណឹង Backend ពីរូប Detail ចាស់ៗដែលមិនត្រូវបានលុប
      // យើងពិនិត្យមើល detailImagePreviews ដើម្បីរករូបដែលមិនទាន់មាន file object (គឺជារូបចាស់)
      const existingDetailImages = detailImagePreviews.value.filter(preview => !preview.startsWith('data:image')); // មិនមែនជា base64
      formData.append('existingDetailImages', JSON.stringify(existingDetailImages));
  }

  try {
    let response;
    if (isEditing.value) {
        // កែប្រែ (PUT)
        response = await axios.put(`http://localhost:5000/api/products/${props.productToEdit.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
    } else {
        // បន្ថែមថ្មី (POST)
        response = await axios.post('http://localhost:5000/api/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
    }
    
    isSuccess.value = true;
    message.value = response.data.message || 'រក្សាទុកទិន្នន័យបានជោគជ័យ!';
    
    setTimeout(() => { 
      message.value = ''; 
      resetForm();
      emit('success'); // ជូនដំណឹងទៅ App.vue ថាជោគជ័យ
    }, 1500);

  } catch (error) {
    console.error(error);
    isSuccess.value = false;
    message.value = error.response?.data?.error || 'មានបញ្ហាក្នុងការរក្សាទុកទិន្នន័យ!';
  } finally {
    isLoading.value = false;
  }
};
</script>