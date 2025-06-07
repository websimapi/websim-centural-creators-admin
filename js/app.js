import { createApp } from 'vue';
import { createRouter, createWebHashHistory } from 'vue-router';

// Import components
import AppComponent from './components/AppComponent.js';
import Dashboard from './views/Dashboard.js';
import Applicants from './views/Applicants.js';
import ApplicantDetails from './views/ApplicantDetails.js';
import AIAnalysis from './views/AIAnalysis.js';
import Settings from './views/Settings.js';

// Import utilities and services
import { authService } from './services/authService.js';
import { dbService } from './services/dbService.js';
import { aiService } from './services/aiService.js';

// Configure routes
const routes = [
    { path: '/', component: Dashboard },
    { path: '/applicants', component: Applicants },
    { path: '/applicants/:id', component: ApplicantDetails, props: true },
    { path: '/ai-analysis', component: AIAnalysis },
    { path: '/settings', component: Settings }
];

const router = createRouter({
    history: createWebHashHistory(),
    routes
});

// Navigation guard for authentication
router.beforeEach((to, from, next) => {
    // For this demo, we'll assume the user is authenticated
    // In a real application, you would check auth status here
    next();
});

// Create and mount the Vue application
const app = createApp(AppComponent);

// Register global properties
app.config.globalProperties.$auth = authService;
app.config.globalProperties.$db = dbService;
app.config.globalProperties.$ai = aiService;

// Use router
app.use(router);

// Mount the app
app.mount('#app');