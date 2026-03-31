// src/main.js
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import axios from 'axios'

// កំណត់ API Base URL តែមួយគត់
axios.defaults.baseURL = 'https://adminmouykea.onrender.com';

createApp(App).mount('#app')