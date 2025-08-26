<template>
    <!-- Alert for errors - Floating top right -->
    <div v-if="error" class="alert-toast pf-v5-c-alert pf-m-danger">
      <div class="pf-v5-c-alert__icon">
        <i class="fas fa-exclamation-circle" aria-hidden="true"></i>
      </div>
      <p class="pf-v5-c-alert__title">
        <strong>{{ $t('error') }}</strong>
      </p>
      <div class="pf-v5-c-alert__description">
        {{ error }}
      </div>
      <div class="pf-v5-c-alert__action">
        <button class="pf-v5-c-button pf-m-plain" type="button" @click.prevent="clearError">
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <!-- Success Alert - Floating top right -->
    <div v-if="successMessage" class="alert-toast pf-v5-c-alert pf-m-success">
      <div class="pf-v5-c-alert__icon">
        <i class="fas fa-check-circle" aria-hidden="true"></i>
      </div>
      <p class="pf-v5-c-alert__title">
        <strong>{{ $t('success') }}</strong>
      </p>
      <div class="pf-v5-c-alert__description">
        {{ successMessage }}
      </div>
      <div class="pf-v5-c-alert__action">
        <button class="pf-v5-c-button pf-m-plain" type="button" @click.prevent="clearSuccess">
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <!-- Containers Section -->
    <section class="pf-v5-c-page__main-section">
      <div class="pf-v5-c-card">
        <div class="pf-v5-c-card__title">
          <h2 class="pf-v5-c-title pf-m-xl">
            <i class="fas fa-cube pf-v5-u-mr-sm"></i>
            {{ $t('containers') }}
            <span class="pf-v5-c-badge pf-m-read pf-v5-u-ml-sm">
              {{ filteredContainers?.length || 0 }}
            </span>
            <span v-if="searchText && filteredContainers?.length !== containers?.length" class="pf-v5-c-badge pf-m-unread pf-v5-u-ml-xs">
              / {{ containers?.length || 0 }}
            </span>
          </h2>
        </div>
        
        <div class="pf-v5-c-card__body" style="padding: 0;">
          <ContainerTable
            v-if="filteredContainers && cockpitService"
            :containers="filteredContainers"
            :loading="loading"
            :cockpit-service="cockpitService"
            :search-text="searchText"
            @container-updated="handleContainerUpdate"
            @error="handleError"
            @success="handleSuccess"
            @search-results="handleSearchResults"
          />
          
          <!-- No search results -->
          <div v-else-if="searchText && filteredContainers && filteredContainers.length === 0" class="pf-v5-c-empty-state pf-v5-u-p-lg">
            <div class="pf-v5-c-empty-state__content">
              <i class="fas fa-search pf-v5-c-empty-state__icon"></i>
              <h2 class="pf-v5-c-title pf-m-lg">{{ $t('noSearchResults') }}</h2>
              <div class="pf-v5-c-empty-state__body">
                <strong>"{{ searchText }}"</strong> {{ $t('searchTermNotFound') }}
              </div>
            </div>
          </div>
          
          <div v-else-if="!cockpitService" class="pf-v5-c-empty-state pf-v5-u-p-lg">
            <div class="pf-v5-c-empty-state__content">
              <i class="fas fa-exclamation-triangle pf-v5-c-empty-state__icon"></i>
              <h2 class="pf-v5-c-title pf-m-lg">{{ $t('cockpitServiceNotStarted') }}</h2>
              <div class="pf-v5-c-empty-state__body">
                {{ $t('cockpitEnvironmentNotFound') }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
</template>

<script>
import ContainerTable from '@/components/ContainerTable.vue'
import { CockpitService } from '@/services/cockpitService.js'

export default {
  name: 'ContainerManager',
  components: {
    ContainerTable
  },
  props: {
    searchText: {
      type: String,
      default: ''
    }
  },
  emits: ['updated', 'search-results'],
  data() {
    return {
      containers: [],
      loading: false,
      error: null,
      successMessage: null,
      cockpitService: null
    }
  },
  computed: {
    filteredContainers() {
      if (!this.containers) return []
      
      if (!this.searchText || this.searchText.trim() === '') {
        return this.containers
      }
      
      const searchTerm = this.searchText.toLowerCase().trim()
      
      return this.containers.filter(container => {
        // Container name, image, command ve state içinde ara
        const nameMatch = container.name?.toLowerCase().includes(searchTerm) || false
        const imageMatch = container.image?.toLowerCase().includes(searchTerm) || false
        const commandMatch = container.command?.toLowerCase().includes(searchTerm) || false
        const stateMatch = container.state?.toLowerCase().includes(searchTerm) || false
        const idMatch = container.id?.toLowerCase().includes(searchTerm) || false
        
        return nameMatch || imageMatch || commandMatch || stateMatch || idMatch
      })
    }
  },
  watch: {
    filteredContainers: {
      handler(newFiltered) {
        // Emit search results count to parent (App.vue)
        this.$emit('search-results', newFiltered?.length || 0)
      },
      immediate: true
    }
  },
  async mounted() {
    try {
      this.cockpitService = new CockpitService()      
      await this.loadContainers()
    } catch (error) {
      this.error = `${this.$t('applicationStartError')}: ${error.message}`
    }
  },
  methods: {
    async loadContainers(silent = false) {
      if (!this.cockpitService) {
        this.error = this.$t('cockpitServiceNotStarted')
        return
      }

      if (!silent) {
        this.loading = true
      }
      this.error = null
      
      try {
        const containerList = await this.cockpitService.getContainers()
        const newContainers = Array.isArray(containerList) ? containerList : []
        
        // Update container list
        this.containers = newContainers
        
      } catch (error) {
        this.error = `${this.$t('containersLoadError')}: ${error.message}`
        this.containers = []
      } finally {
        this.loading = false
      }
    },

    async refreshContainers() {
      // Public method for global refresh
      await this.loadContainers(false)
    },

    async handleContainerUpdate() {
      // For updates coming from container table (silent update)
      this.successMessage = this.$t('containerOperationSuccess')
      await this.loadContainers(true) // silent = true
      this.clearSuccessAfterDelay()
      
      // Notify parent
      this.$emit('updated')
    },

    handleSearchResults(count) {
      // Forward search results from table to parent
      this.$emit('search-results', count)
    },

    handleError(errorMessage) {
      this.error = errorMessage
    },
    
    handleSuccess(successMessage) {
      this.successMessage = successMessage
      this.clearSuccessAfterDelay()
    },

    clearError() {
      this.error = null
    },

    clearSuccess() {
      this.successMessage = null
    },

    clearSuccessAfterDelay() {
      setTimeout(() => {
        this.successMessage = null
      }, 3000)
    }
  }
}
</script>

<style>
/* Dark Theme Variables - CSS custom properties are inherited from App.vue */

/* Dark Theme Card Styles */
.pf-theme-dark .pf-v5-c-card {
  background-color: var(--app-surface-color, #2d2d2d);
  border-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-card__title {
  color: var(--app-text-color, #f0f0f0);
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .pf-v5-c-title {
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Badge Styles */
.pf-theme-dark .pf-v5-c-badge.pf-m-read {
  background-color: rgba(14, 165, 233, 0.2);
  color: #60a5fa;
  border: 1px solid #0ea5e9;
}

.pf-theme-dark .pf-v5-c-badge.pf-m-unread {
  background-color: rgba(59, 130, 246, 0.2);
  color: #93c5fd;
  border: 1px solid #3b82f6;
}

/* Dark Theme Empty State Styles */
.pf-theme-dark .pf-v5-c-empty-state {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-empty-state__icon {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .pf-v5-c-empty-state__body {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .pf-v5-c-empty-state__secondary {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .pf-v5-c-button.pf-m-link {
  color: #60a5fa;
}

.pf-theme-dark .pf-v5-c-button.pf-m-link:hover {
  color: #93c5fd;
}

/* Search icon for empty state */
.pf-theme-dark .fa-search {
  color: #06b6d4;
}

/* Dark Theme Alert Styles */
.pf-theme-dark .pf-v5-c-alert.pf-m-danger {
  background-color: rgba(198, 48, 48, 0.1);
  border-color: #c63030;
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-alert.pf-m-danger .pf-v5-c-alert__icon {
  color: #ff6b6b;
}

.pf-theme-dark .pf-v5-c-alert.pf-m-success {
  background-color: var(--app-success-bg, rgba(92, 184, 92, 0.1));
  border-color: var(--app-success-color, #5cb85c);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-alert.pf-m-success .pf-v5-c-alert__icon {
  color: var(--app-success-color, #5cb85c);
}

.pf-theme-dark .pf-v5-c-alert.pf-m-success .pf-v5-c-alert__title {
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Button Styles */
.pf-theme-dark .pf-v5-c-button.pf-m-plain {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-button.pf-m-plain:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-button.pf-m-plain:focus {
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.3);
}

/* Dark Theme Icons */
.pf-theme-dark .fas {
  color: inherit;
}

.pf-theme-dark .fa-cube {
  color: #73bcf7;
}

.pf-theme-dark .fa-exclamation-triangle {
  color: #f0ad4e;
}

/* Dark Theme Section Background */
.pf-theme-dark .pf-v5-c-page__main-section {
  background-color: var(--app-bg-color, #1a1a1a);
}

/* Dark Theme Table Improvements */
.pf-theme-dark .pf-v5-c-table {
  background-color: transparent;
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-table th {
  background-color: rgba(255, 255, 255, 0.05);
  color: var(--app-text-color, #f0f0f0);
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .pf-v5-c-table td {
  border-bottom-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-table tbody tr:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

/* Dark Theme Loading States */
.pf-theme-dark .pf-v5-c-spinner {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-spinner__clipper {
  border-color: var(--app-text-secondary, #b0b0b0);
}

/* Dark Theme Scrollbar */
.pf-theme-dark .pf-v5-c-card__body::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.pf-theme-dark .pf-v5-c-card__body::-webkit-scrollbar-track {
  background-color: var(--app-surface-color, #2d2d2d);
}

.pf-theme-dark .pf-v5-c-card__body::-webkit-scrollbar-thumb {
  background-color: var(--app-border-color, #4a4a4a);
  border-radius: 4px;
}

.pf-theme-dark .pf-v5-c-card__body::-webkit-scrollbar-thumb:hover {
  background-color: #666;
}

/* Firefox scrollbar for dark theme */
.pf-theme-dark .pf-v5-c-card__body {
  scrollbar-width: thin;
  scrollbar-color: var(--app-border-color, #4a4a4a) var(--app-surface-color, #2d2d2d);
}
</style>

<style scoped>
.pf-v5-c-page__main-section {
  padding: 1.5rem;
}

/* Toast Alert Styles - Floating top right */
.alert-toast {
  position: fixed;
  top: 80px;
  right: 20px;
  z-index: 9999;
  min-width: 350px;
  max-width: 450px;
  box-shadow: var(--app-shadow, 0 4px 12px rgba(0, 0, 0, 0.15));
  animation: slideInFromRight 0.4s ease-out;
}

/* Alert animations */
@keyframes slideInFromRight {
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.pf-v5-c-alert {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Badge styling improvements */
.pf-v5-c-badge.pf-m-read {
  background-color: rgba(132, 136, 138, 0.1);
  color: #000000;
  border: 1px solid #ececec;
  font-size: 0.75rem;
  font-weight: 500;
}

.pf-v5-c-badge.pf-m-unread {
  background-color: rgba(59, 130, 246, 0.1);
  color: #0c1930;
  border: 1px solid #3b82f6;
  font-size: 0.75rem;
  font-weight: 500;
}

/* Icon styling improvements */
.fa-cube {
  color: #000000;
}

.pf-theme-dark .fa-cube {
  color: #73bcf7;
}

/* Search icon for no results */
.fa-search {
  color: #0066cc;
}

/* Empty state improvements */
.pf-v5-c-empty-state__icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.7;
}

.pf-v5-c-empty-state__content {
  text-align: center;
  max-width: 400px;
  margin: 0 auto;
}

.pf-v5-c-empty-state__secondary {
  margin-top: 1rem;
}

.pf-v5-c-button.pf-m-link {
  color: #0066cc;
  text-decoration: none;
  border: none;
  background: transparent;
  padding: 0.5rem 1rem;
  border-radius: 4px;
}

.pf-v5-c-button.pf-m-link:hover {
  background-color: rgba(0, 102, 204, 0.1);
  color: #0052a3;
}

/* Card title improvements */
.pf-v5-c-card__title {
  border-bottom: 1px solid #e3e3e3;
  padding: 1.5rem 1.5rem 1rem 1.5rem;
  margin-bottom: 0;
}

.pf-theme-dark .pf-v5-c-card__title {
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

/* Loading state improvements */
.loading-overlay {
  position: relative;
}

.loading-overlay::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.8);
  z-index: 10;
}

.pf-theme-dark .loading-overlay::after {
  background-color: rgba(0, 0, 0, 0.6);
}

/* Mobile responsive */
@media (max-width: 768px) {
  .pf-v5-c-page__main-section {
    padding: 1rem;
  }

  /* Mobile alert settings */
  .alert-toast {
    top: 60px;
    right: 10px;
    left: 10px;
    min-width: unset;
    max-width: unset;
    width: calc(100% - 20px);
  }

  @keyframes slideInFromRight {
    from {
      opacity: 0;
      transform: translateY(-100%);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}

/* Light theme hover effects */
.pf-v5-c-card:hover {
  transition: box-shadow 0.2s ease-in-out;
}

/* Dark theme hover effects */
.pf-theme-dark .pf-v5-c-card:hover {
  box-shadow: var(--app-shadow, 0 4px 12px rgba(0, 0, 0, 0.3));
}
</style>