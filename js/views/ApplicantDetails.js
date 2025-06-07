import { ref, onMounted } from 'vue';

export default {
  props: ['id'],
  template: `
    <div class="applicant-details" v-if="applicant">
      <div class="page-header">
        <router-link to="/applicants" class="btn btn-sm">
          <i class="fas fa-arrow-left"></i> Back to Applicants
        </router-link>
        <h1 class="page-title">{{ applicant.name }}</h1>
        <span :class="'badge badge-' + applicant.status.toLowerCase()">
          {{ applicant.status }}
        </span>
      </div>
      
      <div class="applicant-content">
        <div class="row">
          <div class="col-md-8">
            <div class="card">
              <div class="card-header">
                <h2 class="card-title">Applicant Information</h2>
              </div>
              <div class="card-body">
                <div class="applicant-details-grid">
                  <div class="detail-group">
                    <h3 class="detail-label">Email:</h3>
                    <p class="detail-value">{{ applicant.email }}</p>
                  </div>
                  <div class="detail-group">
                    <h3 class="detail-label">Phone:</h3>
                    <p class="detail-value">{{ applicant.phone }}</p>
                  </div>
                  <div class="detail-group">
                    <h3 class="detail-label">Field:</h3>
                    <p class="detail-value">{{ applicant.field }}</p>
                  </div>
                  <div class="detail-group">
                    <h3 class="detail-label">Application Date:</h3>
                    <p class="detail-value">{{ formatDate(applicant.date) }}</p>
                  </div>
                  <div class="detail-group">
                    <h3 class="detail-label">Experience Level:</h3>
                    <p class="detail-value">{{ applicant.experienceLevel }}</p>
                  </div>
                  <div class="detail-group">
                    <h3 class="detail-label">AI Score:</h3>
                    <p class="detail-value">{{ applicant.aiScore }}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="card mt-4">
              <div class="card-header">
                <h2 class="card-title">About</h2>
              </div>
              <div class="card-body">
                <p>{{ applicant.about }}</p>
              </div>
            </div>
            
            <div class="card mt-4">
              <div class="card-header">
                <h2 class="card-title">Portfolio Submissions</h2>
              </div>
              <div class="card-body">
                <div class="portfolio-items">
                  <div v-for="(item, index) in applicant.portfolio" :key="index" class="portfolio-item">
                    <div class="portfolio-header">
                      <h3>{{ item.title }}</h3>
                      <span class="portfolio-type">{{ item.type }}</span>
                    </div>
                    <div class="portfolio-content">
                      <div v-if="item.type === 'image'" class="portfolio-image">
                        <img :src="item.url" :alt="item.title">
                      </div>
                      <div v-else-if="item.type === 'video'" class="portfolio-video">
                        <div class="video-placeholder">
                          <i class="fas fa-play-circle"></i>
                          <span>Video: {{ item.title }}</span>
                        </div>
                      </div>
                      <div v-else-if="item.type === 'audio'" class="portfolio-audio">
                        <div class="audio-placeholder">
                          <i class="fas fa-music"></i>
                          <span>Audio: {{ item.title }}</span>
                        </div>
                      </div>
                      <div v-else class="portfolio-link">
                        <a :href="item.url" target="_blank">
                          <i class="fas fa-external-link-alt"></i>
                          View Work
                        </a>
                      </div>
                    </div>
                    <p class="portfolio-description">{{ item.description }}</p>
                    <div class="ai-analysis" v-if="item.aiAnalysis">
                      <h4>AI Analysis:</h4>
                      <div class="ai-score">
                        <div class="score-bar">
                          <div class="score-fill" :style="{ width: (item.aiAnalysis.score * 10) + '%' }"></div>
                        </div>
                        <span class="score-value">{{ item.aiAnalysis.score }}/10</span>
                      </div>
                      <p class="ai-feedback">{{ item.aiAnalysis.feedback }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="col-md-4">
            <div class="card status-card">
              <div class="card-header">
                <h2 class="card-title">Application Status</h2>
              </div>
              <div class="card-body">
                <div class="status-history">
                  <div v-for="(status, index) in applicant.statusHistory" :key="index" class="status-item">
                    <div class="status-date">{{ formatDate(status.date) }}</div>
                    <div class="status-badge">
                      <span :class="'badge badge-' + status.status.toLowerCase()">
                        {{ status.status }}
                      </span>
                    </div>
                    <div class="status-notes" v-if="status.notes">
                      <p>{{ status.notes }}</p>
                    </div>
                  </div>
                </div>
                
                <div class="status-actions" v-if="applicant.status !== 'Approved' && applicant.status !== 'Rejected'">
                  <h3>Update Status</h3>
                  <div class="action-buttons">
                    <button @click="updateStatus('Approved')" class="btn btn-success">Approve</button>
                    <button @click="updateStatus('Rejected')" class="btn btn-danger">Reject</button>
                    <button @click="updateStatus('Reviewing')" class="btn btn-primary">Mark as Reviewing</button>
                  </div>
                  <div class="status-notes-input">
                    <label>Notes:</label>
                    <textarea v-model="statusNotes" class="form-control" rows="3"></textarea>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="card mt-4">
              <div class="card-header">
                <h2 class="card-title">AI Analysis Summary</h2>
              </div>
              <div class="card-body">
                <div class="ai-summary" v-if="applicant.aiSummary">
                  <div class="overall-score">
                    <div class="score-circle">
                      <span class="score-value">{{ applicant.aiSummary.overallScore }}</span>
                    </div>
                    <h3>Overall Score</h3>
                  </div>
                  
                  <div class="ai-metrics">
                    <div class="metric" v-for="(score, key) in applicant.aiSummary.metrics" :key="key">
                      <div class="metric-label">{{ formatMetricName(key) }}</div>
                      <div class="metric-bar">
                        <div class="metric-fill" :style="{ width: (score * 10) + '%' }"></div>
                      </div>
                      <div class="metric-value">{{ score }}/10</div>
                    </div>
                  </div>
                  
                  <div class="ai-recommendation">
                    <h3>AI Recommendation</h3>
                    <p>{{ applicant.aiSummary.recommendation }}</p>
                  </div>
                </div>
                
                <div class="ai-analysis-actions" v-if="!applicant.aiSummary">
                  <p>This application has not been analyzed by AI yet.</p>
                  <button @click="analyzeWithAI" class="btn btn-primary">
                    <i class="fas fa-brain"></i> Analyze with AI
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="loading-state">
      <p>Loading applicant details...</p>
    </div>
  `,
  setup(props) {
    const applicant = ref(null);
    const statusNotes = ref('');
    
    // Mock data for a specific applicant
    const mockApplicant = {
      id: '1',
      name: 'Alex Johnson',
      email: 'alex.johnson@example.com',
      phone: '(555) 123-4567',
      field: 'Visual Art',
      date: '2023-08-15',
      experienceLevel: 'Intermediate',
      status: 'Reviewing',
      aiScore: '8.7/10',
      about: 'I am a passionate visual artist with 5 years of experience in digital painting and illustration. I specialize in creating concept art for games and animated films. My goal is to create visually stunning pieces that tell compelling stories and evoke emotions.',
      portfolio: [
        {
          title: 'Fantasy Landscape',
          type: 'image',
          url: 'https://example.com/portfolio/landscape.jpg',
          description: 'A fantasy landscape depicting a magical forest with floating islands and mystical creatures.',
          aiAnalysis: {
            score: 9.2,
            feedback: 'Exceptional use of color and composition. The piece demonstrates advanced technical skill and creativity. The lighting effects create a magical atmosphere that enhances the fantasy elements.'
          }
        },
        {
          title: 'Character Design Series',
          type: 'image',
          url: 'https://example.com/portfolio/characters.jpg',
          description: 'A series of character designs for a fantasy RPG, including warriors, mages, and mythical creatures.',
          aiAnalysis: {
            score: 8.5,
            feedback: 'Strong character design with good attention to details. The characters have distinctive features and cohesive design language. Some anatomical proportions could be improved for more dynamic poses.'
          }
        },
        {
          title: 'Animation Demo',
          type: 'video',
          url: 'https://example.com/portfolio/animation.mp4',
          description: 'A short animation demonstrating character movement and expressions.',
          aiAnalysis: {
            score: 7.8,
            feedback: 'Good understanding of animation principles. The character movements are fluid and expressive. The timing could be refined in some sequences to enhance the emotional impact.'
          }
        }
      ],
      statusHistory: [
        {
          date: '2023-08-15',
          status: 'Pending',
          notes: 'Application received.'
        },
        {
          date: '2023-08-16',
          status: 'Reviewing',
          notes: 'Initial review in progress. Portfolio shows promising skills.'
        }
      ],
      aiSummary: {
        overallScore: 8.7,
        metrics: {
          technicalSkill: 9.0,
          creativity: 8.7,
          styleConsistency: 8.5,
          composition: 9.2,
          originality: 8.1
        },
        recommendation: 'Based on the AI analysis, this applicant demonstrates strong technical skills and creativity. The portfolio shows a consistent style with excellent composition. Recommended for approval with a focus on further developing originality in future projects.'
      }
    };
    
    onMounted(() => {
      // In a real app, you would fetch the applicant data based on the ID
      // For now, we'll use mock data
      console.log(`Fetching applicant with ID: ${props.id}`);
      
      // Simulate API call delay
      setTimeout(() => {
        applicant.value = mockApplicant;
      }, 500);
    });
    
    const formatDate = (dateStr) => {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };
    
    const formatMetricName = (key) => {
      // Convert camelCase to Title Case with spaces
      return key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase());
    };
    
    const updateStatus = (newStatus) => {
      if (!applicant.value) return;
      
      // Update the applicant status
      applicant.value.status = newStatus;
      
      // Add to status history
      applicant.value.statusHistory.push({
        date: new Date().toISOString().split('T')[0],
        status: newStatus,
        notes: statusNotes.value || `Status updated to ${newStatus}.`
      });
      
      // Clear notes
      statusNotes.value = '';
      
      // In a real app, you would send this update to your backend
      console.log(`Updated status to ${newStatus} for applicant ${props.id}`);
    };
    
    const analyzeWithAI = () => {
      if (!applicant.value) return;
      
      console.log(`Analyzing applicant ${props.id} with AI...`);
      
      // In a real app, this would trigger an AI analysis process
      // For now, we'll simulate it by adding a summary after a delay
      setTimeout(() => {
        applicant.value.aiSummary = {
          overallScore: 7.8,
          metrics: {
            technicalSkill: 8.2,
            creativity: 7.9,
            styleConsistency: 7.5,
            composition: 8.0,
            originality: 7.4
          },
          recommendation: 'This applicant shows good technical skills with potential for growth. The portfolio demonstrates solid fundamentals but could benefit from more diverse and original content. Recommended for further review.'
        };
        
        // Update AI score
        applicant.value.aiScore = '7.8/10';
        
        console.log('AI analysis completed');
      }, 2000);
    };
    
    return {
      applicant,
      statusNotes,
      formatDate,
      formatMetricName,
      updateStatus,
      analyzeWithAI
    };
  }
};