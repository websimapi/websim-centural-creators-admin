import { ref, computed, onMounted } from 'vue';

export default {
  template: `
    <div class="applicants-view">
      <div class="page-header">
        <h1 class="page-title">Applicants</h1>
      </div>
      
      <div class="card">
        <div class="card-header">
          <div class="filters">
            <div class="filter-group">
              <label>Status:</label>
              <select v-model="filters.status" class="form-control">
                <option value="">All</option>
                <option value="Pending">Pending</option>
                <option value="Reviewing">Reviewing</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div class="filter-group">
              <label>Field:</label>
              <select v-model="filters.field" class="form-control">
                <option value="">All</option>
                <option v-for="field in availableFields" :key="field" :value="field">{{ field }}</option>
              </select>
            </div>
            <div class="filter-group">
              <label>AI Score:</label>
              <select v-model="filters.aiScore" class="form-control">
                <option value="">All</option>
                <option value="high">High (8+)</option>
                <option value="medium">Medium (5-8)</option>
                <option value="low">Low (Below 5)</option>
                <option value="none">Not Analyzed</option>
              </select>
            </div>
            <div class="search-group">
              <input type="text" v-model="searchQuery" class="form-control" placeholder="Search applicants...">
            </div>
          </div>
        </div>
        
        <div class="card-body">
          <table class="table applicants-table">
            <thead>
              <tr>
                <th @click="sortBy('name')">Name <i v-if="sortColumn === 'name'" :class="sortDirection === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down'"></i></th>
                <th @click="sortBy('field')">Field <i v-if="sortColumn === 'field'" :class="sortDirection === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down'"></i></th>
                <th @click="sortBy('date')">Application Date <i v-if="sortColumn === 'date'" :class="sortDirection === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down'"></i></th>
                <th @click="sortBy('status')">Status <i v-if="sortColumn === 'status'" :class="sortDirection === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down'"></i></th>
                <th @click="sortBy('aiScore')">AI Score <i v-if="sortColumn === 'aiScore'" :class="sortDirection === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down'"></i></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="applicant in filteredApplicants" :key="applicant.id">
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
                  <div class="actions">
                    <router-link :to="'/applicants/' + applicant.id" class="btn btn-sm btn-primary">
                      View
                    </router-link>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredApplicants.length === 0">
                <td colspan="6" class="text-center">No applicants found matching your criteria.</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div class="card-footer">
          <div class="pagination">
            <button @click="prevPage" :disabled="currentPage === 1" class="btn btn-sm">Previous</button>
            <span>Page {{ currentPage }} of {{ totalPages }}</span>
            <button @click="nextPage" :disabled="currentPage === totalPages" class="btn btn-sm">Next</button>
          </div>
        </div>
      </div>
    </div>
  `,
  setup() {
    // Mock data - in a real app, this would come from an API
    const allApplicants = ref([
      { id: '1', name: 'Alex Johnson', field: 'Visual Art', date: '2023-08-15', status: 'Approved', aiScore: '8.7/10' },
      { id: '2', name: 'Maya Patel', field: 'Music Production', date: '2023-08-14', status: 'Reviewing', aiScore: '7.5/10' },
      { id: '3', name: 'Carlos Rodriguez', field: 'Game Design', date: '2023-08-14', status: 'Pending', aiScore: 'N/A' },
      { id: '4', name: 'Sarah Kim', field: 'Digital Illustration', date: '2023-08-13', status: 'Rejected', aiScore: '4.2/10' },
      { id: '5', name: 'Jake Williams', field: 'Animation', date: '2023-08-12', status: 'Approved', aiScore: '9.1/10' },
      { id: '6', name: 'Emily Chen', field: 'Visual Art', date: '2023-08-11', status: 'Approved', aiScore: '8.5/10' },
      { id: '7', name: 'David Miller', field: 'Music Production', date: '2023-08-10', status: 'Pending', aiScore: 'N/A' },
      { id: '8', name: 'Sophia Garcia', field: 'Digital Illustration', date: '2023-08-09', status: 'Reviewing', aiScore: '6.8/10' },
      { id: '9', name: 'Liam Johnson', field: 'Game Design', date: '2023-08-08', status: 'Rejected', aiScore: '3.9/10' },
      { id: '10', name: 'Olivia Brown', field: 'Animation', date: '2023-08-07', status: 'Approved', aiScore: '8.9/10' },
      { id: '11', name: 'Noah Smith', field: '3D Modeling', date: '2023-08-06', status: 'Pending', aiScore: 'N/A' },
      { id: '12', name: 'Emma Wilson', field: 'UI/UX Design', date: '2023-08-05', status: 'Reviewing', aiScore: '7.2/10' },
      { id: '13', name: 'Aiden Taylor', field: 'Content Creation', date: '2023-08-04', status: 'Approved', aiScore: '8.3/10' },
      { id: '14', name: 'Ava Martin', field: 'Photography', date: '2023-08-03', status: 'Rejected', aiScore: '4.5/10' },
      { id: '15', name: 'James Anderson', field: 'Video Editing', date: '2023-08-02', status: 'Pending', aiScore: 'N/A' }
    ]);
    
    // Filter and pagination state
    const filters = ref({
      status: '',
      field: '',
      aiScore: ''
    });
    const searchQuery = ref('');
    const sortColumn = ref('date');
    const sortDirection = ref('desc');
    const itemsPerPage = 10;
    const currentPage = ref(1);
    
    // Get unique fields for filter dropdown
    const availableFields = computed(() => {
      const fields = new Set(allApplicants.value.map(app => app.field));
      return [...fields];
    });
    
    // Filter applicants based on selected filters and search query
    const filteredApplicants = computed(() => {
      let result = [...allApplicants.value];
      
      // Apply status filter
      if (filters.value.status) {
        result = result.filter(app => app.status === filters.value.status);
      }
      
      // Apply field filter
      if (filters.value.field) {
        result = result.filter(app => app.field === filters.value.field);
      }
      
      // Apply AI score filter
      if (filters.value.aiScore) {
        switch(filters.value.aiScore) {
          case 'high':
            result = result.filter(app => {
              const score = parseFloat(app.aiScore);
              return !isNaN(score) && score >= 8;
            });
            break;
          case 'medium':
            result = result.filter(app => {
              const score = parseFloat(app.aiScore);
              return !isNaN(score) && score >= 5 && score < 8;
            });
            break;
          case 'low':
            result = result.filter(app => {
              const score = parseFloat(app.aiScore);
              return !isNaN(score) && score < 5;
            });
            break;
          case 'none':
            result = result.filter(app => app.aiScore === 'N/A');
            break;
        }
      }
      
      // Apply search query
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase();
        result = result.filter(app => 
          app.name.toLowerCase().includes(query) ||
          app.field.toLowerCase().includes(query)
        );
      }
      
      // Apply sorting
      result.sort((a, b) => {
        let comparison = 0;
        
        if (sortColumn.value === 'date') {
          comparison = new Date(a.date) - new Date(b.date);
        } else if (sortColumn.value === 'aiScore') {
          const scoreA = a.aiScore === 'N/A' ? -1 : parseFloat(a.aiScore);
          const scoreB = b.aiScore === 'N/A' ? -1 : parseFloat(b.aiScore);
          comparison = scoreA - scoreB;
        } else {
          comparison = a[sortColumn.value].localeCompare(b[sortColumn.value]);
        }
        
        return sortDirection.value === 'asc' ? comparison : -comparison;
      });
      
      return result;
    });
    
    // Paginated applicants
    const paginatedApplicants = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage;
      const end = start + itemsPerPage;
      return filteredApplicants.value.slice(start, end);
    });
    
    // Total pages for pagination
    const totalPages = computed(() => {
      return Math.ceil(filteredApplicants.value.length / itemsPerPage) || 1;
    });
    
    // Pagination methods
    const nextPage = () => {
      if (currentPage.value < totalPages.value) {
        currentPage.value++;
      }
    };
    
    const prevPage = () => {
      if (currentPage.value > 1) {
        currentPage.value--;
      }
    };
    
    // Sorting method
    const sortBy = (column) => {
      if (sortColumn.value === column) {
        sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
      } else {
        sortColumn.value = column;
        sortDirection.value = 'asc';
      }
    };
    
    const formatDate = (dateStr) => {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };
    
    onMounted(() => {
      // In a real app, this is where you would fetch applicants from an API
      console.log('Applicants component mounted');
    });
    
    return {
      allApplicants,
      filteredApplicants: paginatedApplicants,
      filters,
      searchQuery,
      availableFields,
      sortColumn,
      sortDirection,
      currentPage,
      totalPages,
      nextPage,
      prevPage,
      sortBy,
      formatDate
    };
  }
};