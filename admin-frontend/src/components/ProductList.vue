<template>
  <div class="relative">
    <div class="mb-10 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
      <div>
        <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight">បញ្ជីទំនិញទាំងអស់</h2>
        <p class="text-slate-500 mt-2 text-sm md:text-base">គ្រប់គ្រង និងកែប្រែស្ថានភាពទំនិញរបស់អ្នកយ៉ាងរហ័ស។</p>
      </div>
       <button @click="fetchProducts" class="px-5 py-3 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-bold transition-all flex items-center gap-2 shadow-sm self-start md:self-auto disabled:opacity-70 disabled:cursor-not-allowed" :disabled="isLoading">
          <svg class="w-4 h-4" :class="isLoading ? 'animate-spin text-indigo-500' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 003 12m10-10V4m0 0H8m5 0l-5 5m11 5v5h-.582m-15.356-2A8.001 8.001 0 0021 12m-10 10v-5m0 0H8m5 0l-5 5"></path></svg>
          {{ isLoading ? 'កំពុងទាញយក...' : 'ទាញទិន្នន័យថ្មី' }}
       </button>
    </div>

    <div v-if="isLoading && products.length === 0" class="flex flex-col justify-center items-center h-80 bg-white rounded-[2rem] border border-slate-100 p-10 text-center gap-4">
      <div class="animate-spin rounded-full h-14 w-14 border-b-4 border-indigo-600 shadow-inner"></div>
       <p class="text-lg font-bold text-indigo-700">កំពុងទាញយកទិន្នន័យទំនិញ...</p>
    </div>

    <div v-else-if="products.length === 0" class="bg-white rounded-[2rem] border border-slate-100 p-16 text-center shadow-[0_8px_30px_rgb(0,0,0,0.03)] animate-fade-in">
      <div class="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
        <svg class="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
      </div>
      <h3 class="text-xl font-bold text-slate-700">មិនទាន់មានទំនិញទេ</h3>
      <p class="text-slate-500 mt-2 max-w-md mx-auto">សូមបញ្ចូលទំនិញថ្មីរបស់អ្នក ដើម្បីបង្ហាញនៅក្នុងបញ្ជីនេះ។</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <div v-for="product in products" :key="product.id" 
           class="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.03)] border border-slate-50 overflow-hidden hover:shadow-[0_12px_40px_rgb(0,0,0,0.1)] transition-all group flex flex-col h-full animate-fade-in relative">
        
        <div class="absolute top-4 right-4 z-10 flex gap-2">
            <button @click="toggleStatus(product)" 
                    :class="product.status === 'មានស្តុក' ? 'bg-emerald-100/90 text-emerald-700 border-emerald-200' : 'bg-rose-100/90 text-rose-700 border-rose-200'"
                    class="px-3 py-1.5 rounded-xl text-xs font-bold backdrop-blur-sm border shadow-sm flex items-center gap-1.5 transition-colors">
              <span :class="product.status === 'មានស្តុក' ? 'bg-emerald-500' : 'bg-rose-500'" class="w-2 h-2 rounded-full animate-pulse flex-shrink-0"></span>
              {{ product.status }}
            </button>
        </div>

        <div class="flex-shrink-0 bg-slate-100/60 p-4 border-b border-slate-100">
           <div class="h-60 rounded-3xl overflow-hidden shadow-inner border border-slate-200/60 mb-4 bg-white">
                <img :src="getCurrentImageUrl(product)" class="w-full h-full object-contain" />
           </div>

           <div v-if="hasGalleryImages(product)" class="flex gap-2.5 overflow-x-auto custom-scroll pb-1.5 px-0.5">
               <button @click="setMainCurrentImage(product, -1)" class="w-16 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 shadow-sm"
                   :class="product.currentGalleryIndex === -1 ? 'border-indigo-500 shadow-md ring-2 ring-indigo-200' : 'border-slate-200/60 hover:border-slate-300'">
                   <img :src="product.mainImage" class="w-full h-full object-cover" />
               </button>
               <button v-for="(image, index) in product.detailImages" :key="index" @click="setMainCurrentImage(product, index)" class="w-16 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 shadow-sm"
                   :class="product.currentGalleryIndex === index ? 'border-indigo-500 shadow-md ring-2 ring-indigo-200' : 'border-slate-200/60 hover:border-slate-300'">
                   <img :src="image" class="w-full h-full object-cover" />
               </button>
           </div>
        </div>

        <div class="p-6 flex flex-col flex-grow">
          <div class="mb-3">
            <h3 class="font-bold text-xl text-slate-800 line-clamp-1" :title="product.name">{{ product.name }}</h3>
          </div>
          
          <p class="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 mb-4">
            {{ product.currency === 'KHR' ? '៛' : '$' }}{{ product.price.toLocaleString() }}
          </p>

          <p class="text-sm text-slate-500 line-clamp-2 mb-6 h-10 font-medium leading-relaxed">{{ product.description || 'មិនមានការពិពណ៌នា...' }}</p>

          <div class="flex gap-3 pt-6 border-t border-slate-100 mt-auto">
            <button @click="onEditClick(product)" class="flex-1 h-12 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2.5 shadow-sm active:scale-95">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
              កែប្រែ
            </button>
            <button @click="onDeleteClick(product)" class="px-5 h-12 bg-rose-50 hover:bg-rose-100 text-rose-600 py-2.5 rounded-2xl text-sm font-bold transition-all flex items-center justify-center active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed">
              <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
          </div>
        </div>

      </div>
    </div>

    <Transition name="modal-fade">
        <div v-if="deleteModal.show" class="fixed inset-0 z-[100] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" aria-hidden="true" @click="cancelDelete"></div>
                <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div class="inline-block align-bottom bg-white rounded-3xl text-left overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.1)] transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-slate-100 animate-modal-pop">
                    <div class="bg-white px-6 pt-8 pb-6 sm:px-8 sm:pt-10 sm:pb-8">
                        <div class="sm:flex sm:items-start">
                            <div class="mx-auto flex-shrink-0 flex items-center justify-center h-16 w-16 rounded-full bg-rose-100 sm:mx-0 sm:h-14 sm:w-14 shadow-inner">
                                <svg class="h-8 w-8 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            </div>
                            <div class="mt-5 text-center sm:mt-0 sm:ml-6 sm:text-left flex-grow">
                                <h3 class="text-2xl font-extrabold text-slate-900 leading-tight" id="modal-title">លុបទំនិញ?</h3>
                                <p class="text-base text-slate-500 mt-2 font-medium">តើលោកគ្រូពិតជាចង់លុបទំនិញឈ្មោះ <span class="font-bold text-slate-800">「{{ deleteModal.productName }}」</span> នេះមែនទេ? សកម្មភាពនេះមិនអាចទាញយកវិញបានទេ។</p>
                                
                                <p v-if="errorOnDelete" class="text-sm font-bold text-rose-600 mt-4 bg-rose-50 p-3 rounded-xl border border-rose-100">🚫 មានបញ្ហាក្នុងការលុបទំនិញ សូមព្យាយាមម្តងទៀត។</p>
                            </div>
                        </div>
                    </div>
                    <div class="bg-slate-50/50 px-6 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row-reverse gap-3 border-t border-slate-100">
                        <button type="button" @click="confirmDelete" :disabled="isLoadingOnDelete" class="w-full sm:w-auto h-12 inline-flex justify-center items-center rounded-2xl border border-transparent shadow-[0_5px_15px_rgba(225,29,72,0.2)] px-6 bg-rose-600 text-base font-bold text-white hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-200 transition-all disabled:opacity-70 active:scale-95">
                           <svg v-if="isLoadingOnDelete" class="animate-spin -ml-1 mr-2.5 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            {{ isLoadingOnDelete ? 'កំពុងលុប...' : 'យល់ព្រមលុប' }}
                        </button>
                        <button type="button" @click="cancelDelete" class="w-full sm:w-auto h-12 inline-flex justify-center items-center rounded-2xl border border-slate-200 shadow-sm px-6 bg-white text-base font-bold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100 transition-all active:scale-95">
                            បោះបង់
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Transition>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import axios from 'axios';

const emit = defineEmits(['edit']);

const products = ref([]);
const isLoading = ref(true);

const deleteModal = reactive({
    show: false,
    productId: null,
    productName: ''
});
const isLoadingOnDelete = ref(false);
const errorOnDelete = ref(false);

const fetchProducts = async () => {
  isLoading.value = true;
  products.value = [];
  try {
    const response = await axios.get('http://localhost:5000/api/products');
    products.value = response.data.map(product => ({...product, currentGalleryIndex: -1}));
  } catch (error) {
    console.error('Error fetching products:', error);
  } finally {
    isLoading.value = false;
  }
};

const setMainCurrentImage = (product, index) => {
    product.currentGalleryIndex = index;
}

const getCurrentImageUrl = (product) => {
    if (product.currentGalleryIndex === -1 || !product.detailImages || product.detailImages.length === 0) {
        return product.mainImage; 
    }
    if (product.detailImages[product.currentGalleryIndex]) {
        return product.detailImages[product.currentGalleryIndex];
    }
    return product.mainImage; 
}

const hasGalleryImages = (product) => {
    return product.detailImages && product.detailImages.length > 0;
}

const toggleStatus = async (product) => {
  const oldStatus = product.status;
  const newStatus = oldStatus === 'មានស្តុក' ? 'អស់ស្តុក' : 'មានស្តុក';
  
  product.status = newStatus; 

  try {
    await axios.patch(`http://localhost:5000/api/products/${product.id}/status`, { status: newStatus });
  } catch (error) {
    console.error('Error updating status:', error);
    product.status = oldStatus; 
    alert('មានបញ្ហាក្នុងការប្តូរស្ថានភាព');
  }
};

const onEditClick = (product) => {
    emit('edit', product); 
}

const onDeleteClick = (product) => {
    deleteModal.productId = product.id;
    deleteModal.productName = product.name;
    deleteModal.show = true; 
    errorOnDelete.value = false;
};

const cancelDelete = () => {
    if (isLoadingOnDelete.value) return; 
    deleteModal.show = false;
    setTimeout(() => {
        deleteModal.productId = null;
        deleteModal.productName = '';
    }, 300);
};

const confirmDelete = async () => {
    if (!deleteModal.productId || isLoadingOnDelete.value) return;
    
    isLoadingOnDelete.value = true;
    errorOnDelete.value = false;
    
    try {
        await axios.delete(`http://localhost:5000/api/products/${deleteModal.productId}`);
        products.value = products.value.filter(p => p.id !== deleteModal.productId);
        
        isLoadingOnDelete.value = false;
        deleteModal.show = false;
    } catch (error) {
        console.error('Error deleting product:', error);
        isLoadingOnDelete.value = false;
        errorOnDelete.value = true; 
    }
};

onMounted(() => {
  fetchProducts();
});
</script>

<style scoped>
.custom-scroll::-webkit-scrollbar { height: 6px; }
.custom-scroll::-webkit-scrollbar-track { background: transparent; }
.custom-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
.custom-scroll::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.3s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }

@keyframes modalPop { from { transform: scale(0.9) translateY(20px); opacity: 0; } to { transform: scale(1) translateY(0); opacity: 1; } }
.animate-modal-pop { animation: modalPop 0.3s ease-out; }
</style>