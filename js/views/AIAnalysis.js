import { ref, onMounted } from 'vue';

export default {
  template: `
    <div class="ai-analysis-view">
      <div class="page-header">
        <h1 class="page-title">AI Analysis Dashboard</h1>
      </div>
      
      <div class="row">
        <div class="col-md-8">
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">Analysis Overview</h2>
            </div>
            <div class="card-body">
              <div class="stats-overview grid">
                <div class="stat-card">
                  <div class="stat-value">{{ stats.totalAnalyzed }}</div>
                  <div class="stat-label">Analyzed Applications</div>
                </div>
                <div class="stat-card">
                  <div class="stat-value">{{ stats.averageScore }}/10</div>
                  <div class="stat-label">Average Score</div>
                </div>
                <div class="stat-card">
                  <div class="stat-value">{{ stats.pendingAnalysis }}</div>
                  <div class="stat-label">Pending Analysis</div>
                </div>
                <div class="stat-card">
                  <div class="stat-value">{{ stats.highScorers }}</div>
                  <div class="stat-label">High Scorers (8+)</div>
                </div>
              </div>
              
              <div class="charts-container">
                <div class="chart-wrapper">
                  <h3 class="chart-title">Score Distribution</h3>
                  <canvas ref="scoreDistribution"></canvas>
                </div>
                <div class="chart-wrapper">
                  <h3 class="chart-title">Analysis by Field</h3>
                  <canvas ref="fieldAnalysis"></canvas>
                </div>
              </div>
            </div>
          </div>
          
          <div class="card mt-4">
            <div class="card-header">
              <h2 class="card-title">Recent AI Analyses</h2>
            </div>
            <div class="card-body">
              <table class="table">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Field</th>
                    <th>Analyzed Date</th>
                    <th>AI Score</th>
                    <th>Recommendation</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="analysis in recentAnalyses" :key="analysis.id">
                    <td>{{ analysis.applicantName }}</td>
                    <td>{{ analysis.field }}</td>
                    <td>{{ formatDate(analysis.date) }}</td>
                    <td>
                      <div class="score-pill">
                        {{ analysis.score }}/10
                      </div>
                    </td>
                    <td>{{ truncate(analysis.recommendation, 50) }}</td>
                    <td>
                      <router-link :to="'/applicants/' + analysis.applicantId" class="btn btn-sm btn-primary">
                        View Details
                      </router-link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <div class="col-md-4">
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">AI Analysis Settings</h2>
            </div>
            <div class="card-body">
              <form @submit.prevent="saveSettings" class="settings-form">
                <div class="form-group">
                  <label class="form-label">Analysis Model</label>
                  <select v-model="settings.model" class="form-control">
                    <option value="standard">Standard</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label class="form-label">Auto-analyze new applications</label>
                  <div class="toggle-switch">
                    <input type="checkbox" id="autoAnalyze" v-model="settings.autoAnalyze">
                    <label for="autoAnalyze"></label>
                  </div>
                </div>
                
                <div class="form-group">
                  <label class="form-label">Evaluation Criteria Weights</label>
                  
                  <div class="slider-group" v-for="(weight, key) in settings.weights" :key="key">
                    <div class="slider-header">
                      <span class="slider-label">{{ formatCriteriaName(key) }}</span>
                      <span class="slider-value">{{ weight }}</span>
                    </div>
                    <input type="range" v-model.number="settings.weights[key]" min="1" max="10" class="range-slider">
                  </div>
                </div>
                
                <div class="form-group">
                  <label class="form-label">Approval Threshold Score</label>
                  <div class="threshold-slider">
                    <input type="range" v-model.number="settings.approvalThreshold" min="1" max="10" step="0.5" class="range-slider">
                    <div class="threshold-value">{{ settings.approvalThreshold }}/10</div>
                  </div>
                </div>
                
                <button type="submit" class="btn btn-primary btn-block">Save Settings</button>
              </form>
            </div>
          </div>
          
          <div class="card mt-4">
            <div class="card-header">
              <h2 class="card-title">Batch Processing</h2>
            </div>
            <div class="card-body">
              <p>Run AI analysis on multiple applications at once.</p>
              
              <div class="form-group">
                <label class="form-label">Select Applications</label>
                <select v-model="batchProcessing.applicants" multiple class="form-control" size="5">
                  <option v-for="app in pendingApplicants" :key="app.id" :value="app.id">
                    {{ app.name }} - {{ app.field }}
                  </option>
                </select>
              </div>
              
              <button @click="runBatchAnalysis" class="btn btn-primary btn-block" :disabled="batchProcessing.isRunning || batchProcessing.applicants.length === 0">
                <span v-if="batchProcessing.isRunning">
                  <i class="fas fa-spinner fa-spin"></i> Processing...
                </span>
                <span v-else>
                  <i class="fas fa-play"></i> Run Batch Analysis
                </span>
              </button>
              
              <div class="progress mt-3" v-if="batchProcessing.isRunning">
                <div class="progress-bar" :style="{ width: batchProcessing.progress + '%' }">{{ batchProcessing.progress }}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  setup() {
    const scoreDistribution = ref(null);
    const fieldAnalysis = ref(null);
    
    // Stats for the dashboard
    const stats = ref({
      totalAnalyzed: 87,
      averageScore: 7.4,
      pendingAnalysis: 12,
      highScorers: 31
    });
    
    // AI Analysis settings
    const settings = ref({
      model: 'advanced',
      autoAnalyze: true,
      weights: {
        technicalSkill: 8,
        creativity: 7,
        originality: 6,
        styleConsistency: 7,
        composition: 8
      },
      approvalThreshold: 7.5
    });
    
    // Recent analyses
    const recentAnalyses = ref([
      { id: '1', applicantId: '1', applicantName: 'Alex Johnson', field: 'Visual Art', date: '2023-08-15', score: 8.7, recommendation: 'Strong technical skills and creativity. Recommended for approval.' },
      { id: '2', applicantId: '2', applicantName: 'Maya Patel', field: 'Music Production', date: '2023-08-14', score: 7.5, recommendation: 'Good potential with room for growth. Consider for mentorship program.' },
      { id: '3', applicantId: '5', applicantName: 'Jake Williams', field: 'Animation', date: '2023-08-12', score: 9.1, recommendation: 'Exceptional talent with unique style. Strongly recommended for approval.' },
      { id: '4', applicantId: '4', applicantName: 'Sarah Kim', field: 'Digital Illustration', date: '2023-08-13', score: 4.2, recommendation: 'Needs significant improvement in core skills. Not recommended at this time.' },
      { id: '5', applicantId: '6', applicantName: 'Emily Chen', field: 'Visual Art', date: '2023-08-11', score: 8.5, recommendation: 'Consistent quality work with strong artistic vision. Recommended for approval.' }
    ]);
    
    // Pending applicants for batch processing
    const pendingApplicants = ref([
      { id: '3', name: 'Carlos Rodriguez', field: 'Game Design' },
      { id: '7', name: 'David Miller', field: 'Music Production' },
      { id: '11', name: 'Noah Smith', field: '3D Modeling' },
      { id: '15', name: 'James Anderson', field: 'Video Editing' }
    ]);
    
    // Batch processing state
    const batchProcessing = ref({
      applicants: [],
      isRunning: false,
      progress: 0
    });
    
    onMounted(() => {
      initCharts();
    });
    
    const initCharts = () => {
      // Score distribution chart
      if (scoreDistribution.value) {
        const ctx1 = scoreDistribution.value.getContext('2d');
        new Chart(ctx1, {
          type: 'bar',
          data: {
            labels: ['1-2', '2-3', '3-4', '4-5', '5-6', '6-7', '7-8', '8-9', '9-10'],
            datasets: [{
              label: 'Applicants',
              data: [2, 4, 7, 10, 15, 18, 21, 16, 7],
              backgroundColor: 'rgba(52, 152, 219, 0.6)',
              borderColor: 'rgba(52, 152, 219, 1)',
              borderWidth: 1
            }]
          },
          options: {
            responsive: true,
            scales: {
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: 'Number of Applicants'
                }
              },
              x: {
                title: {
                  display: true,
                  text: 'Score Range'
                }
              }
            }
          }
        });
      }
      
      // Field analysis chart
      if (fieldAnalysis.value) {
        const ctx2 = fieldAnalysis.value.getContext('2d');
        new Chart(ctx2, {
          type: 'radar',
          data: {
            labels: ['Technical Skill', 'Creativity', 'Originality', 'Style Consistency', 'Composition'],
            datasets: [
              {
                label: 'Visual Art',
                data: [8.5, 8.7, 7.9, 8.2, 8.8],
                backgroundColor: 'rgba(52, 152, 219, 0.2)',
                borderColor: 'rgba(52, 152, 219, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(52, 152, 219, 1)'
              },
              {
                label: 'Music Production',
                data: [7.8, 8.2, 8.5, 7.5, 7.9],
                backgroundColor: 'rgba(46, 204, 113, 0.2)',
                borderColor: 'rgba(46, 204, 113, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(46, 204, 113, 1)'
              },
              {
                label: 'Animation',
                data: [8.9, 8.1, 7.8, 8.7, 9.0],
                backgroundColor: 'rgba(231, 76, 60, 0.2)',
                borderColor: 'rgba(231, 76, 60, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(231, 76, 60, 1)'
              }
            ]
          },
          options: {
            responsive: true,
            scales: {
              r: {
                min: 0,
                max: 10,
                ticks: {
                  stepSize: 2
                }
              }
            }
          }
        });
      }
    };
    
    const formatDate = (dateStr) => {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };
    
    const truncate = (text, length) => {
      return text.length > length ? text.substring(0, length) + '...' : text;
    };
    
    const formatCriteriaName = (key) => {
      // Convert camelCase to Title Case with spaces
      return key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase());
    };
    
    const saveSettings = () => {
      console.log('Saving AI analysis settings:', settings.value);
      // In a real app, you would send these settings to your backend
      alert('Settings saved successfully!');
    };
    
    const runBatchAnalysis = () => {
      if (batchProcessing.value.applicants.length === 0) return;
      
      batchProcessing.value.isRunning = true;
      batchProcessing.value.progress = 0;
      
      console.log(`Starting batch analysis for ${batchProcessing.value.applicants.length} applicants`);
      
      // Simulate the batch processing with a timer
      const totalApplicants = batchProcessing.value.applicants.length;
      let processed = 0;
      
      const processInterval = setInterval(() => {
        processed++;
        batchProcessing.value.progress = Math.round((processed / totalApplicants) * 100);
        
        if (processed >= totalApplicants) {
          clearInterval(processInterval);
          batchProcessing.value.isRunning = false;
          batchProcessing.value.applicants = [];
          
          // Update stats
          stats.value.totalAnalyzed += totalApplicants;
          stats.value.pendingAnalysis -= totalApplicants;
          
          // In a real app, you would update the UI with the actual results
          alert('Batch analysis completed successfully!');
        }
      }, 1000);
    };
    
    return {
      scoreDistribution,
      fieldAnalysis,
      stats,
      settings,
      recentAnalyses,
      pendingApplicants,
      batchProcessing,
      formatDate,
      truncate,
      formatCriteriaName,
      saveSettings,
      runBatchAnalysis
    };
  }
};