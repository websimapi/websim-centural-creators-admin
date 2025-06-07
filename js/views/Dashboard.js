import { ref, onMounted } from 'vue';
import Chart from 'chart.js';

export default {
    template: `
        <div class="dashboard">
            <h1 class="page-title">Dashboard</h1>
            
            <div class="stats-overview grid">
                <div class="card stat-card">
                    <div class="stat-value">{{ stats.totalApplicants }}</div>
                    <div class="stat-label">Total Applicants</div>
                </div>
                <div class="card stat-card">
                    <div class="stat-value">{{ stats.pendingReview }}</div>
                    <div class="stat-label">Pending Review</div>
                </div>
                <div class="card stat-card">
                    <div class="stat-value">{{ stats.approved }}</div>
                    <div class="stat-label">Approved</div>
                </div>
                <div class="card stat-card">
                    <div class="stat-value">{{ stats.rejected }}</div>
                    <div class="stat-label">Rejected</div>
                </div>
            </div>
            
            <div class="row">
                <div class="card chart-card">
                    <div class="card-header">
                        <h2 class="card-title">Application Trends</h2>
                    </div>
                    <div class="card-body">
                        <canvas ref="applicationsChart"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="row">
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">Recent Applications</h2>
                        <router-link to="/applicants" class="btn btn-primary">View All</router-link>
                    </div>
                    <div class="card-body">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Field</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>AI Score</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="applicant in recentApplicants" :key="applicant.id">
                                    <td>{{ applicant.name }}</td>
                                    <td>{{ applicant.field }}</td>
                                    <td>{{ formatDate(applicant.date) }}</td>
                                    <td>
                                        <span :class="'badge badge-' + applicant.status.toLowerCase()">
                                            {{ applicant.status }}
                                        </span>
                                    </td>
                                    <td>{{ applicant.aiScore }}</td>
                                    <td>
                                        <router-link :to="'/applicants/' + applicant.id" class="btn btn-sm btn-primary">
                                            View
                                        </router-link>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const applicationsChart = ref(null);
        const stats = ref({
            totalApplicants: 124,
            pendingReview: 28,
            approved: 72,
            rejected: 24
        });
        
        const recentApplicants = ref([
            { id: '1', name: 'Alex Johnson', field: 'Visual Art', date: '2023-08-15', status: 'Approved', aiScore: '8.7/10' },
            { id: '2', name: 'Maya Patel', field: 'Music Production', date: '2023-08-14', status: 'Reviewing', aiScore: '7.5/10' },
            { id: '3', name: 'Carlos Rodriguez', field: 'Game Design', date: '2023-08-14', status: 'Pending', aiScore: 'N/A' },
            { id: '4', name: 'Sarah Kim', field: 'Digital Illustration', date: '2023-08-13', status: 'Rejected', aiScore: '4.2/10' },
            { id: '5', name: 'Jake Williams', field: 'Animation', date: '2023-08-12', status: 'Approved', aiScore: '9.1/10' }
        ]);
        
        onMounted(() => {
            // Initialize chart
            if (applicationsChart.value) {
                const ctx = applicationsChart.value.getContext('2d');
                new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
                        datasets: [{
                            label: 'Applications',
                            data: [12, 19, 15, 25, 22, 30, 28, 36],
                            borderColor: '#3498db',
                            backgroundColor: 'rgba(52, 152, 219, 0.1)',
                            borderWidth: 2,
                            tension: 0.3,
                            fill: true
                        }]
                    },
                    options: {
                        responsive: true,
                        scales: {
                            y: {
                                beginAtZero: true
                            }
                        }
                    }
                });
            }
        });
        
        const formatDate = (dateStr) => {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        };
        
        return {
            applicationsChart,
            stats,
            recentApplicants,
            formatDate
        };
    }
};