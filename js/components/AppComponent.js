export default {
    template: `
        <div class="app-container">
            <aside class="sidebar">
                <div class="sidebar-header">
                    <h1 class="logo">Centural Creators</h1>
                </div>
                <nav class="sidebar-nav">
                    <ul class="nav-list">
                        <li class="nav-item" :class="{ active: $route.path === '/' }">
                            <router-link class="nav-link" to="/">
                                <i class="fas fa-tachometer-alt"></i> Dashboard
                            </router-link>
                        </li>
                        <li class="nav-item" :class="{ active: $route.path.startsWith('/applicants') }">
                            <router-link class="nav-link" to="/applicants">
                                <i class="fas fa-users"></i> Applicants
                            </router-link>
                        </li>
                        <li class="nav-item" :class="{ active: $route.path === '/ai-analysis' }">
                            <router-link class="nav-link" to="/ai-analysis">
                                <i class="fas fa-brain"></i> AI Analysis
                            </router-link>
                        </li>
                        <li class="nav-item" :class="{ active: $route.path === '/settings' }">
                            <router-link class="nav-link" to="/settings">
                                <i class="fas fa-cog"></i> Settings
                            </router-link>
                        </li>
                    </ul>
                </nav>
            </aside>
            <main class="main-content">
                <header class="header">
                    <div class="header-search">
                        <input type="text" placeholder="Search..." class="form-control">
                    </div>
                    <div class="header-actions">
                        <div class="user-dropdown">
                            <span class="user-name">@api (Team Lead)</span>
                        </div>
                    </div>
                </header>
                <div class="content-wrapper">
                    <router-view></router-view>
                </div>
            </main>
        </div>
    `,
    data() {
        return {
            // App-level state if needed
        };
    },
    created() {
        // Load any application-wide data here
        this.loadFontAwesome();
    },
    methods: {
        loadFontAwesome() {
            // Dynamically load Font Awesome for icons
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css';
            document.head.appendChild(link);
        }
    }
};