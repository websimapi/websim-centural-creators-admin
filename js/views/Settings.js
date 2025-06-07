import { ref, onMounted } from 'vue';

export default {
  template: `
    <div class="settings-view">
      <div class="page-header">
        <h1 class="page-title">Settings</h1>
      </div>

      <div class="row">
        <div class="col-md-8">
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">General Settings</h2>
            </div>
            <div class="card-body">
              <form @submit.prevent="saveGeneralSettings" class="settings-form">
                <div class="form-group">
                  <label class="form-label">Platform Name</label>
                  <input type="text" v-model="generalSettings.platformName" class="form-control">
                </div>

                <div class="form-group">
                  <label class="form-label">Admin Email</label>
                  <input type="email" v-model="generalSettings.adminEmail" class="form-control">
                </div>

                <div class="form-group">
                  <label class="form-label">Application Process</label>
                  <select v-model="generalSettings.applicationProcess" class="form-control">
                    <option value="open">Open (Anyone can apply)</option>
                    <option value="invite">Invite Only</option>
                    <option value="scheduled">Scheduled Periods</option>
                  </select>
                </div>

                <div class="form-group" v-if="generalSettings.applicationProcess === 'scheduled'">
                  <label class="form-label">Next Application Period</label>
                  <div class="date-range">
                    <input type="date" v-model="generalSettings.applicationStartDate" class="form-control">
                    <span>to</span>
                    <input type="date" v-model="generalSettings.applicationEndDate" class="form-control">
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Notifications</label>
                  <div class="checkbox-group">
                    <div class="checkbox-item">
                      <input type="checkbox" id="notifyNewApp" v-model="generalSettings.notifications.newApplication">
                      <label for="notifyNewApp">New Applications</label>
                    </div>
                    <div class="checkbox-item">
                      <input type="checkbox" id="notifyStatusChange" v-model="generalSettings.notifications.statusChange">
                      <label for="notifyStatusChange">Status Changes</label>
                    </div>
                    <div class="checkbox-item">
                      <input type="checkbox" id="notifyAIComplete" v-model="generalSettings.notifications.aiAnalysisComplete">
                      <label for="notifyAIComplete">AI Analysis Complete</label>
                    </div>
                  </div>
                </div>

                <button type="submit" class="btn btn-primary">Save General Settings</button>
              </form>
            </div>
          </div>

          <div class="card mt-4">
            <div class="card-header">
              <h2 class="card-title">Application Form Fields</h2>
              <button @click="addField" class="btn btn-sm btn-primary">Add Field</button>
            </div>
            <div class="card-body">
              <div class="form-fields-list">
                <div v-for="(field, index) in formFields" :key="index" class="form-field-item">
                  <div class="field-header">
                    <h3 class="field-name">{{ field.label }}</h3>
                    <div class="field-actions">
                      <button @click="editField(index)" class="btn btn-sm"><i class="fas fa-edit"></i></button>
                      <button @click="removeField(index)" class="btn btn-sm btn-danger"><i class="fas fa-trash"></i></button>
                    </div>
                  </div>
                  <div class="field-details">
                    <div class="field-type">Type: {{ field.type }}</div>
                    <div class="field-required">{{ field.required ? 'Required' : 'Optional' }}</div>
                  </div>
                </div>
              </div>

              <div v-if="editingField !== null" class="field-editor">
                <h3>{{ isNewField ? 'Add Field' : 'Edit Field' }}</h3>
                <div class="form-group">
                  <label class="form-label">Field Label</label>
                  <input type="text" v-model="fieldEditor.label" class="form-control">
                </div>
                <div class="form-group">
                  <label class="form-label">Field Type</label>
                  <select v-model="fieldEditor.type" class="form-control">
                    <option value="text">Text</option>
                    <option value="textarea">Text Area</option>
                    <option value="email">Email</option>
                    <option value="number">Number</option>
                    <option value="select">Dropdown</option>
                    <option value="checkbox">Checkbox</option>
                    <option value="file">File Upload</option>
                  </select>
                </div>
                <div class="form-group" v-if="fieldEditor.type === 'select'">
                  <label class="form-label">Options (one per line)</label>
                  <textarea v-model="fieldEditor.options" class="form-control" rows="4"></textarea>
                </div>
                <div class="form-group">
                  <div class="checkbox-item">
                    <input type="checkbox" id="fieldRequired" v-model="fieldEditor.required">
                    <label for="fieldRequired">Required Field</label>
                  </div>
                </div>
                <div class="button-group">
                  <button @click="saveField" class="btn btn-primary">Save Field</button>
                  <button @click="cancelEditField" class="btn">Cancel</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-4">
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">User Management</h2>
            </div>
            <div class="card-body">
              <div class="users-list">
                <div v-for="(user, index) in users" :key="index" class="user-item">
                  <div class="user-info">
                    <div class="user-name">{{ user.name }}</div>
                    <div class="user-role">{{ user.role }}</div>
                  </div>
                  <div class="user-actions">
                    <button class="btn btn-sm" @click="editUser(index)"><i class="fas fa-edit"></i></button>
                  </div>
                </div>
              </div>

              <button @click="addUser" class="btn btn-primary btn-block mt-3">
                <i class="fas fa-plus"></i> Add Admin User
              </button>
            </div>
          </div>

          <div class="card mt-4">
            <div class="card-header">
              <h2 class="card-title">System Information</h2>
            </div>
            <div class="card-body">
              <div class="system-info">
                <div class="info-item">
                  <div class="info-label">Version</div>
                  <div class="info-value">1.0.0</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Last Updated</div>
                  <div class="info-value">{{ formatDate(systemInfo.lastUpdated) }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">Database Status</div>
                  <div class="info-value">
                    <span class="status-indicator" :class="{ 'status-ok': systemInfo.databaseStatus === 'Connected' }"></span>
                    {{ systemInfo.databaseStatus }}
                  </div>
                </div>
                <div class="info-item">
                  <div class="info-label">AI System Status</div>
                  <div class="info-value">
                    <span class="status-indicator" :class="{ 'status-ok': systemInfo.aiSystemStatus === 'Operational' }"></span>
                    {{ systemInfo.aiSystemStatus }}
                  </div>
                </div>
                <div class="info-item">
                  <div class="info-label">Storage Used</div>
                  <div class="info-value">{{ systemInfo.storageUsed }} / {{ systemInfo.storageTotal }}</div>
                </div>
              </div>

              <div class="system-actions mt-3">
                <button @click="checkForUpdates" class="btn btn-block">
                  <i class="fas fa-sync"></i> Check for Updates
                </button>
                <button @click="backupSystem" class="btn btn-block mt-2">
                  <i class="fas fa-download"></i> Backup System
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- User Edit Modal -->
      <div v-if="showUserModal" class="modal-overlay">
        <div class="modal-container">
          <div class="modal-header">
            <h3>{{ isNewUser ? 'Add User' : 'Edit User' }}</h3>
            <button @click="closeUserModal" class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Name</label>
              <input type="text" v-model="userEditor.name" class="form-control">
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" v-model="userEditor.email" class="form-control">
            </div>
            <div class="form-group">
              <label class="form-label">Role</label>
              <select v-model="userEditor.role" class="form-control">
                <option value="Admin">Admin</option>
                <option value="Team Lead">Team Lead</option>
                <option value="Reviewer">Reviewer</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <div class="form-group" v-if="isNewUser">
              <label class="form-label">Password</label>
              <input type="password" v-model="userEditor.password" class="form-control">
            </div>
          </div>
          <div class="modal-footer">
            <button @click="saveUser" class="btn btn-primary">Save</button>
            <button @click="closeUserModal" class="btn">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  `,
  setup() {
    // General settings
    const generalSettings = ref({
      platformName: 'Centural Creators',
      adminEmail: 'admin@centralcreators.com',
      applicationProcess: 'open',
      applicationStartDate: '',
      applicationEndDate: '',
      notifications: {
        newApplication: true,
        statusChange: true,
        aiAnalysisComplete: false
      }
    });

    // Form fields
    const formFields = ref([
      { label: 'Full Name', type: 'text', required: true },
      { label: 'Email', type: 'email', required: true },
      { label: 'Phone Number', type: 'text', required: false },
      { label: 'Field of Work', type: 'select', options: 'Visual Art\nMusic Production\nGame Design\nDigital Illustration\nAnimation\n3D Modeling\nUI/UX Design\nContent Creation\nPhotography\nVideo Editing', required: true },
      { label: 'Experience Level', type: 'select', options: 'Beginner\nIntermediate\nAdvanced\nExpert', required: true },
      { label: 'Portfolio URL', type: 'text', required: false },
      { label: 'Upload Samples', type: 'file', required: true },
      { label: 'About Yourself', type: 'textarea', required: true }
    ]);

    // Users
    const users = ref([
      { name: '@api', email: 'api@centralcreators.com', role: 'Team Lead' },
      { name: 'Admin User', email: 'admin@centralcreators.com', role: 'Admin' },
      { name: 'John Reviewer', email: 'john@centralcreators.com', role: 'Reviewer' },
      { name: 'Sarah Viewer', email: 'sarah@centralcreators.com', role: 'Viewer' }
    ]);

    // System information
    const systemInfo = ref({
      lastUpdated: '2023-08-10',
      databaseStatus: 'Connected',
      aiSystemStatus: 'Operational',
      storageUsed: '2.7 GB',
      storageTotal: '10 GB'
    });

    // Field editor state
    const editingField = ref(null);
    const fieldEditor = ref({});
    const isNewField = ref(false);

    // User editor state
    const showUserModal = ref(false);
    const editingUser = ref(null);
    const userEditor = ref({});
    const isNewUser = ref(false);

    const saveGeneralSettings = () => {
      console.log('Saving general settings:', generalSettings.value);
      // In a real app, you would send these settings to your backend
      alert('General settings saved successfully!');
    };

    const addField = () => {
      isNewField.value = true;
      editingField.value = formFields.value.length;
      fieldEditor.value = {
        label: '',
        type: 'text',
        options: '',
        required: false
      };
    };

    const editField = (index) => {
      isNewField.value = false;
      editingField.value = index;
      // Create a copy of the field to edit
      fieldEditor.value = { ...formFields.value[index] };
    };

    const saveField = () => {
      if (!fieldEditor.value.label) {
        alert('Field label is required');
        return;
      }

      if (isNewField.value) {
        formFields.value.push({ ...fieldEditor.value });
      } else {
        formFields.value[editingField.value] = { ...fieldEditor.value };
      }

      cancelEditField();
    };

    const removeField = (index) => {
      if (confirm('Are you sure you want to remove this field?')) {
        formFields.value.splice(index, 1);
      }
    };

    const cancelEditField = () => {
      editingField.value = null;
      fieldEditor.value = {};
    };

    const addUser = () => {
      isNewUser.value = true;
      userEditor.value = {
        name: '',
        email: '',
        role: 'Reviewer',
        password: ''
      };
      showUserModal.value = true;
    };

    const editUser = (index) => {
      isNewUser.value = false;
      editingUser.value = index;
      userEditor.value = { ...users.value[index] };
      showUserModal.value = true;
    };

    const saveUser = () => {
      if (!userEditor.value.name || !userEditor.value.email) {
        alert('Name and email are required');
        return;
      }

      if (isNewUser.value) {
        if (!userEditor.value.password) {
          alert('Password is required for new users');
          return;
        }
        users.value.push({ ...userEditor.value });
      } else {
        users.value[editingUser.value] = { ...userEditor.value };
      }

      closeUserModal();
    };

    const closeUserModal = () => {
      showUserModal.value = false;
      editingUser.value = null;
      userEditor.value = {};
    };

    const checkForUpdates = () => {
      console.log('Checking for updates...');
      // Simulate checking for updates
      setTimeout(() => {
        alert('System is up to date!');
      }, 1000);
    };

    const backupSystem = () => {
      console.log('Initiating system backup...');
      // Simulate backup process
      alert('Backup process started. You will be notified when complete.');
    };

    const formatDate = (dateStr) => {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    onMounted(() => {
      // In a real app, you would fetch the settings from your backend
      console.log('Settings component mounted');
    });

    return {
      generalSettings,
      formFields,
      users,
      systemInfo,
      editingField,
      fieldEditor,
      isNewField,
      showUserModal,
      userEditor,
      isNewUser,
      saveGeneralSettings,
      addField,
      editField,
      saveField,
      removeField,
      cancelEditField,
      addUser,
      editUser,
      saveUser,
      closeUserModal,
      checkForUpdates,
      backupSystem,
      formatDate
    };
  }
};