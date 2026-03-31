<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden font-khmer">
    
    <div class="absolute top-[-10%] left-[-10%] w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

    <div class="max-w-md w-full bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white p-8 sm:p-10 relative z-10 animate-fade-in">
      
      <div class="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-indigo-200 mx-auto mb-6">
        A
      </div>

      <div class="text-center mb-10">
        <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
          {{ isLogin ? 'ចូលប្រើប្រាស់' : 'បង្កើតគណនីថ្មី' }}
        </h2>
        <p class="text-slate-500 text-sm">
          {{ isLogin ? 'សូមបញ្ចូលឈ្មោះ និងលេខសម្ងាត់របស់អ្នក' : 'សូមបំពេញព័ត៌មានខាងក្រោមដើម្បីបង្កើតគណនី' }}
        </p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        
        <div>
          <label class="block text-sm font-bold text-slate-700 mb-2">ឈ្មោះអ្នកប្រើប្រាស់ (Username)</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            </div>
            <input type="text" v-model="form.username" required 
                   class="w-full pl-12 pr-5 py-4 bg-white border border-slate-200/80 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-800 font-medium placeholder-slate-400" 
                   placeholder="admin..." />
          </div>
        </div>

        <div>
          <label class="block text-sm font-bold text-slate-700 mb-2">លេខសម្ងាត់ (Password)</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
            </div>
            <input type="password" v-model="form.password" required 
                   class="w-full pl-12 pr-5 py-4 bg-white border border-slate-200/80 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-800 font-medium placeholder-slate-400" 
                   placeholder="••••••••" />
          </div>
        </div>

        <div v-if="errorMessage" class="p-3 bg-rose-50 text-rose-600 rounded-xl text-sm font-bold text-center border border-rose-100 animate-fade-in">
          {{ errorMessage }}
        </div>

        <button type="submit" :disabled="isLoading" 
                class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-[0_8px_20px_rgba(79,70,229,0.25)] hover:shadow-[0_12px_25px_rgba(79,70,229,0.35)] flex justify-center items-center gap-3 active:scale-[0.98] disabled:opacity-70 mt-2">
          <svg v-if="isLoading" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <span class="text-lg tracking-wide">{{ isLoading ? 'កំពុងដំណើរការ...' : (isLogin ? 'ចូលគណនី' : 'បង្កើតគណនី') }}</span>
        </button>

      </form>

      <div class="mt-8 text-center">
        <p class="text-slate-500 text-sm">
          {{ isLogin ? 'មិនទាន់មានគណនីមែនទេ?' : 'មានគណនីរួចហើយ?' }}
          <button @click="toggleMode" class="font-bold text-indigo-600 hover:text-indigo-500 transition-colors ml-1 focus:outline-none">
            {{ isLogin ? 'បង្កើតថ្មី' : 'ចូលគណនី' }}
          </button>
        </p>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import axios from 'axios';

const emit = defineEmits(['login-success']);

const isLogin = ref(true); // true = ផ្ទាំង Login, false = ផ្ទាំង Register
const isLoading = ref(false);
const errorMessage = ref('');

const form = reactive({
  username: '',
  password: ''
});

const toggleMode = () => {
  isLogin.value = !isLogin.value;
  errorMessage.value = '';
  form.username = '';
  form.password = '';
};

const handleSubmit = async () => {
  isLoading.value = true;
  errorMessage.value = '';

  try {
    const endpoint = isLogin.value ? '/api/login' : '/api/register';
    
    // បាញ់ API ទៅកាន់ Backend 
    const response = await axios.post(endpoint, {
      username: form.username,
      password: form.password
    });

    // បើជោគជ័យ
    if (isLogin.value) {
      // ជូនដំណឹងទៅ App.vue ថាបាន Login ជោគជ័យ
      emit('login-success', response.data);
    } else {
      // បើ Register ជោគជ័យ ឲ្យលោតទៅផ្ទាំង Login វិញ
      alert('បង្កើតគណនីបានជោគជ័យ! សូមចូលគណនី។');
      toggleMode();
    }
    
  } catch (error) {
    // ចាប់យក Error ពី Backend
    errorMessage.value = error.response?.data?.error || 'មានបញ្ហាក្នុងការភ្ជាប់ទៅកាន់ Server!';
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
@keyframes blob {
  0% { transform: translate(0px, 0px) scale(1); }
  33% { transform: translate(30px, -50px) scale(1.1); }
  66% { transform: translate(-20px, 20px) scale(0.9); }
  100% { transform: translate(0px, 0px) scale(1); }
}
.animate-blob {
  animation: blob 7s infinite;
}
.animation-delay-2000 {
  animation-delay: 2s;
}
.animate-fade-in { 
  animation: fadeIn 0.4s ease-out; 
}
@keyframes fadeIn { 
  from { opacity: 0; transform: translateY(10px); } 
  to { opacity: 1; transform: translateY(0); } 
}
</style>