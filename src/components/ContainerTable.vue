<template>
  <div class="pf-v5-c-table-wrapper">
    <div v-if="loading" class="pf-v5-c-empty-state pf-v5-u-p-lg">
      <div class="pf-v5-c-empty-state__content">
        <div class="pf-v5-c-spinner pf-m-xl">
          <span class="pf-v5-c-spinner__clipper"></span>
          <span class="pf-v5-c-spinner__lead-ball"></span>
          <span class="pf-v5-c-spinner__tail-ball"></span>
        </div>
        <h2 class="pf-v5-c-title pf-m-lg">{{ $t('containersLoading') }}</h2>
      </div>
    </div>

    <table v-else class="pf-v5-c-table pf-m-grid-md" role="grid">
      <thead>
        <tr role="row">
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-10">
            <span class="pf-v5-screen-reader">{{ $t('expandCollapse') }}</span>
          </th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th">{{ $t('name') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-15">{{ $t('image') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th command-column">{{ $t('command') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th state-column">{{ $t('state') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-10">{{ $t('actions') }}</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <template v-for="container in (containers || [])" :key="container.id || container.name">
          <!-- Ana container satırı -->
          <tr role="row" :class="{ 'search-highlight': isSearchMatch(container) }">
            <td role="gridcell" class="pf-v5-c-table__td pf-v5-c-table__toggle">
              <button
                class="pf-v5-c-button pf-m-plain"
                type="button"
                @click.prevent="toggleDetails(container.id)"
                :aria-expanded="openDetails[container.id]"
              >
                <div class="pf-v5-c-table__toggle-icon" :class="{ 'rotated': openDetails[container.id] }">
                  <i class="fas fa-angle-down" aria-hidden="true"></i>
                </div>
              </button>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td">
              <strong v-html="highlightSearchTerm(container.name)"></strong>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td">
              <span v-html="highlightSearchTerm(container.image)"></span>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td command-column">
              <span :title="container.command" v-html="highlightSearchTerm(truncateCommand(container.command))"></span>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td state-column">
              <span 
                class="pf-v5-c-label"
                :class="getStateLabelClass(container.state)"
              >
                <span class="pf-v5-c-label__content">
                  <span class="pf-v5-c-label__text" v-html="highlightSearchTerm(container.state)"></span>
                </span>
              </span>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td">
              <div class="action-buttons">
                <button 
                  v-if="container.state !== 'running'"
                  class="pf-v5-c-button pf-m-primary pf-m-small"
                  type="button"
                  @click.prevent="startContainer(container)"
                  :disabled="actionLoading[container.id]"
                  :title="$t('startContainer')"
                >
                  <i class="fas fa-play"></i>
                </button>
                
                <button 
                  v-if="container.state === 'running'"
                  class="pf-v5-c-button pf-m-warning pf-m-small"
                  type="button"
                  @click.prevent="stopContainer(container)"
                  :disabled="actionLoading[container.id]"
                  :title="$t('stopContainer')"
                >
                  <i class="fas fa-stop"></i>
                </button>
                
                <button 
                  class="pf-v5-c-button pf-m-secondary pf-m-small"
                  type="button"
                  @click.prevent="restartContainer(container)"
                  :disabled="actionLoading[container.id]"
                  :title="$t('restartContainer')"
                >
                  <i class="fas fa-redo"></i>
                </button>
                
                <button 
                  class="pf-v5-c-button pf-m-danger pf-m-small"
                  type="button"
                  @click.prevent="removeContainer(container)"
                  :disabled="actionLoading[container.id]"
                  :title="$t('removeContainer')"
                >
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
          
          <!-- Detay satırı -->
          <tr v-if="openDetails[container.id]" class="detail-row">
            <td colspan="6" class="detail-cell">
              <ContainerDetails
                :container="container"
                :cockpit-service="cockpitService"
                @loading="(loading) => updateActionLoading(container.id, loading)"
                @success="(message) => $emit('success', message)"
                @error="(message) => $emit('error', message)"
              />
            </td>
          </tr>
        </template>
      </tbody>
    </table>

    <div v-if="!loading && (!containers || containers.length === 0)" class="pf-v5-c-empty-state">
      <div class="pf-v5-c-empty-state__content">
        <i class="fas fa-cube pf-v5-c-empty-state__icon" aria-hidden="true"></i>
        <h2 class="pf-v5-c-title pf-m-lg">
          {{ searchText ? $t('noSearchResults') : $t('noContainersFound') }}
        </h2>
        <div class="pf-v5-c-empty-state__body">
          <span v-if="searchText">
            <strong>"{{ searchText }}"</strong> {{ $t('searchTermNotFound') }}
          </span>
          <span v-else>
            {{ $t('createContainersMessage') }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ContainerDetails from '@/components/ContainerDetails.vue'

export default {
  name: 'ContainerTable',
  components: {
    ContainerDetails
  },
  inject: {
    // App.vue'dan gelen Cockpit dil bilgisini al
    getCockpitLanguage: {
      default: () => () => 'en'
    },
    getCockpitTheme: {
      default: () => () => 'light'
    }
  },
  props: {
    containers: {
      type: Array,
      required: true,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    cockpitService: {
      type: Object,
      required: true
    },
    searchText: {
      type: String,
      default: ''
    }
  },
  emits: ['container-updated', 'error', 'success', 'search-results'],
  data() {
    return {
      openDetails: {},
      actionLoading: {},
      savedScrollY: 0
    }
  },
  watch: {
    containers: {
      handler(newContainers, oldContainers) {
        // When container list changes, clean up actionLoading for missing containers only
        if (oldContainers && newContainers) {
          const newIds = newContainers.map(c => c.id)
          const cleanedActionLoading = {}
          
          // Keep loading state only for containers that still exist
          Object.keys(this.actionLoading).forEach(containerId => {
            if (newIds.includes(containerId)) {
              cleanedActionLoading[containerId] = this.actionLoading[containerId]
            }
          })
          
          this.actionLoading = cleanedActionLoading
          
          // If container details are open and container still exists, keep them open
          const openDetailsKeys = Object.keys(this.openDetails).filter(key => this.openDetails[key])
          const newOpenDetails = {}
          
          openDetailsKeys.forEach(containerId => {
            // Keep details open if container still exists in list
            if (newContainers.some(container => container.id === containerId)) {
              newOpenDetails[containerId] = true
            }
          })
          
          this.openDetails = newOpenDetails
        }

        // Emit search results count
        this.$emit('search-results', newContainers?.length || 0)
      },
      immediate: true
    }
  },
  mounted() {
  },
  methods: {
    isSearchMatch(container) {
      if (!this.searchText) return false
      
      const searchTerm = this.searchText.toLowerCase().trim()
      return container.name?.toLowerCase().includes(searchTerm) ||
             container.image?.toLowerCase().includes(searchTerm) ||
             container.command?.toLowerCase().includes(searchTerm) ||
             container.state?.toLowerCase().includes(searchTerm)
    },

    highlightSearchTerm(text) {
      if (!this.searchText || !text) return text
      
      const searchTerm = this.searchText.trim()
      if (!searchTerm) return text
      
      const regex = new RegExp(`(${this.escapeRegExp(searchTerm)})`, 'gi')
      return text.replace(regex, '<mark class="search-highlight-text">$1</mark>')
    },

    escapeRegExp(string) {
      return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    },

    toggleDetails(containerId) {
      // Save scroll position
      this.savedScrollY = window.scrollY
      
      // Use spread operator for Vue 3 reactivity
      if (this.openDetails[containerId]) {
        this.openDetails = { ...this.openDetails, [containerId]: false }
      } else {
        // Close all details first (only one detail open at a time)
        this.openDetails = { [containerId]: true }
      }
      
      // Always preserve scroll position
      this.preserveScroll()
    },

    preserveScroll() {
      // Multiple safety layers
      this.$nextTick(() => {
        window.scrollTo({ top: this.savedScrollY, behavior: 'instant' })
        
        // Double check - verify again after 50ms
        setTimeout(() => {
          if (window.scrollY !== this.savedScrollY) {
            window.scrollTo({ top: this.savedScrollY, behavior: 'instant' })
          }
        }, 50)
      })
    },

    getStateLabelClass(state) {
      const classes = {
        'running': 'pf-m-green',
        'stopped': 'pf-m-red', 
        'created': 'pf-m-orange',
        'unknown': 'pf-m-grey'
      }
      return classes[state] || 'pf-m-grey'
    },

    truncateCommand(command) {
      if (!command) return ''
      return command.length > 50 ? command.substring(0, 50) + '...' : command
    },

    async startContainer(container) {
      this.savedScrollY = window.scrollY
      this.actionLoading = { ...this.actionLoading, [container.id]: true }
      try {
        await this.cockpitService.startContainer(container.id)
        this.$emit('container-updated')
      } catch (error) {
        this.showError(this.$t('startError') + ': ' + error.message)
      } finally {
        this.actionLoading = { ...this.actionLoading, [container.id]: false }
        this.preserveScroll()
      }
    },

    async stopContainer(container) {
      this.savedScrollY = window.scrollY
      this.actionLoading = { ...this.actionLoading, [container.id]: true }
      try {
        await this.cockpitService.stopContainer(container.id)
        this.$emit('container-updated')
      } catch (error) {
        this.showError(this.$t('stopError') + ': ' + error.message)
      } finally {
        this.actionLoading = { ...this.actionLoading, [container.id]: false }
        this.preserveScroll()
      }
    },

    async restartContainer(container) {
      this.savedScrollY = window.scrollY
      this.actionLoading = { ...this.actionLoading, [container.id]: true }
      try {
        await this.cockpitService.restartContainer(container.id)
        this.$emit('container-updated')
      } catch (error) {
        this.showError(this.$t('restartError') + ': ' + error.message)
      } finally {
        this.actionLoading = { ...this.actionLoading, [container.id]: false }
        this.preserveScroll()
      }
    },

    async removeContainer(container) {
      const confirmMessage = `${container.name} ${this.$t('confirmContainerRemove')}`
      if (confirm(confirmMessage)) {
        this.savedScrollY = window.scrollY
        this.actionLoading = { ...this.actionLoading, [container.id]: true }
        try {
          await this.cockpitService.removeContainer(container.id)
          this.$emit('container-updated')
        } catch (error) {
          this.showError(this.$t('removeError') + ': ' + error.message)
        } finally {
          this.actionLoading = { ...this.actionLoading, [container.id]: false }
          this.preserveScroll()
        }
      }
    },

    updateActionLoading(containerId, loading) {
      this.actionLoading = { ...this.actionLoading, [containerId]: loading }
    },

    showError(message) {
      // Send error to parent component
      this.$emit('error', message)
    }
  }
}
</script>

<style>
/* Dark Theme Table CSS - Container Table için */

/* Dark Theme Table */
.pf-theme-dark .pf-v5-c-table {
  background-color: var(--app-surface-color, #2d2d2d);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-table__th {
  background-color: rgba(255, 255, 255, 0.05);
  color: var(--app-text-color, #f0f0f0);
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .pf-v5-c-table__td {
  border-bottom-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-color, #f0f0f0);
  background-color: transparent;
}

.pf-theme-dark .pf-v5-c-table tbody tr {
  border-bottom-color: var(--app-border-color, #4a4a4a);
  background-color: transparent;
}

.pf-theme-dark .pf-v5-c-table tbody tr:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

/* Dark Theme Search Highlight */
.pf-theme-dark .search-highlight-text {
  background-color: rgba(255, 193, 7, 0.3);
  color: #ffc107;
  border-radius: 2px;
  padding: 1px 2px;
}

.pf-theme-dark .search-highlight {
  background-color: rgba(14, 165, 233, 0.1);
  border-left: 3px solid #0ea5e9;
}

/* Dark Theme Detail Row */
.pf-theme-dark .detail-row {
  background-color: rgba(255, 255, 255, 0.02) !important;
}

.pf-theme-dark .detail-cell {
  border-bottom-color: #0ea5e9;
  background-color: rgba(255, 255, 255, 0.02) !important;
}

/* Dark Theme Labels - Container States */
.pf-theme-dark .pf-v5-c-label.pf-m-green {
  background-color: rgba(34, 197, 94, 0.2);
  color: #4ade80;
}

.pf-theme-dark .pf-v5-c-label.pf-m-red {
  background-color: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

.pf-theme-dark .pf-v5-c-label.pf-m-orange {
  background-color: rgba(249, 115, 22, 0.2);
  color: #fb923c;
}

.pf-theme-dark .pf-v5-c-label.pf-m-grey {
  background-color: rgba(156, 163, 175, 0.2);
  color: #d1d5db;
}

/* Dark Theme Buttons */
.pf-theme-dark .pf-v5-c-button.pf-m-plain {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-button.pf-m-plain:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-button.pf-m-primary {
  background-color: #0ea5e9;
  border-color: #0ea5e9;
}

.pf-theme-dark .pf-v5-c-button.pf-m-primary:hover {
  background-color: #0284c7;
  border-color: #0284c7;
}

.pf-theme-dark .pf-v5-c-button.pf-m-primary:disabled {
  background-color: rgba(14, 165, 233, 0.5);
  border-color: rgba(14, 165, 233, 0.5);
}

.pf-theme-dark .pf-v5-c-button.pf-m-warning {
  background-color: #f59e0b;
  border-color: #f59e0b;
  color: #000;
}

.pf-theme-dark .pf-v5-c-button.pf-m-warning:hover {
  background-color: #d97706;
  border-color: #d97706;
}

.pf-theme-dark .pf-v5-c-button.pf-m-secondary {
  background-color: #64748b;
  border-color: #64748b;
  color: white;
}

.pf-theme-dark .pf-v5-c-button.pf-m-secondary:hover {
  background-color: #475569;
  border-color: #475569;
}

.pf-theme-dark .pf-v5-c-button.pf-m-danger {
  background-color: #ef4444;
  border-color: #ef4444;
}

.pf-theme-dark .pf-v5-c-button.pf-m-danger:hover {
  background-color: #dc2626;
  border-color: #dc2626;
}

/* Dark Theme Button Icons */
.pf-theme-dark .fa-play {
  color: white;
}

.pf-theme-dark .fa-stop {
  color: #000;
}

.pf-theme-dark .fa-redo {
  color: white;
}

.pf-theme-dark .fa-trash {
  color: white;
}

.pf-theme-dark .fa-angle-down {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-table__toggle-icon {
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Container Names */
.pf-theme-dark .pf-v5-c-table__td strong {
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Command Text */
.pf-theme-dark .command-column span {
  color: var(--app-text-secondary, #b0b0b0);
  font-family: 'Courier New', monospace;
}

/* Dark Theme Empty State */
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

.pf-theme-dark .fa-cube {
  color: #06b6d4;
}

.pf-theme-dark .pf-v5-c-spinner {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-spinner__clipper {
  border-color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .pf-v5-c-button:focus {
  outline-color: #60a5fa;
  box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.5);
}

.pf-theme-dark .pf-v5-c-table-wrapper {
  background-color: var(--app-surface-color, #2d2d2d);
  border-radius: 8px;
  border: 1px solid var(--app-border-color, #4a4a4a);
}
</style>

<style scoped>
.command-column {
  width: 40%;
}

.state-column {
  width: 100px;
}

/* Search highlighting */
.search-highlight {
  background-color: rgba(66, 165, 245, 0.1);
  border-left: 3px solid #42a5f5;
}

.search-highlight-text {
  background-color: rgba(255, 193, 7, 0.4);
  color: #e65100;
  font-weight: 600;
  border-radius: 2px;
  padding: 1px 2px;
}

/* Control all scroll movements */
html {
  scroll-behavior: auto !important; /* No smooth scroll */
}

body {
  scroll-behavior: auto !important;
}

/* Prevent sudden visual changes in container table */
.pf-v5-c-table tbody tr {
  transition: none !important; /* No transitions */
}

.detail-row {
  transition: none !important;
}

.pf-v5-c-table {
  border-collapse: collapse;
}

.pf-v5-c-table tbody tr {
  border-bottom: 2px solid #dee2e6;
  background-color: white;
}

/* Dark theme override */
.pf-theme-dark .pf-v5-c-table tbody tr {
  background-color: transparent !important;
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

.pf-v5-c-table__td {
  padding: 0.5rem;
  vertical-align: middle;
  border-bottom: 1px solid #dee2e6;
}

.pf-v5-c-table__th {
  padding: 0.75rem 0.5rem;
  vertical-align: middle;
  border-bottom: 3px solid #6c757d;
  background-color: #f8f9fa;
  font-weight: 600;
}

.pf-v5-c-table__toggle {
  text-align: center;
  vertical-align: middle;
}

.pf-v5-c-table__toggle-icon {
  transition: transform 0.3s ease;
  display: inline-block;
}

.pf-v5-c-table__toggle-icon i {
  transform: rotate(0deg);
  transition: transform 0.3s ease;
}

.pf-v5-c-table__toggle-icon.rotated i {
  transform: rotate(90deg);
}

.detail-row {
  background-color: #f8f9fa;
}

/* Dark theme override for detail row */
.pf-theme-dark .detail-row {
  background-color: rgba(255, 255, 255, 0.02) !important;
}

.detail-cell {
  padding: 1.5rem;
  border-bottom: 3px solid #007bff;
  background-color: #f8f9fa;
}

/* Dark theme override for detail cell */
.pf-theme-dark .detail-cell {
  background-color: rgba(255, 255, 255, 0.02) !important;
  border-bottom-color: #0ea5e9;
}

.action-buttons {
  display: flex;
  gap: 0.25rem;
  justify-content: flex-start;
}

.action-buttons .pf-v5-c-button {
  min-width: 2rem;
  padding: 0.25rem 0.5rem;
}

/* Prevent page jumps */
.pf-v5-c-button:focus {
  outline: 2px solid #0066cc;
  outline-offset: 2px;
}

/* Label improvements */
.pf-v5-c-label {
  font-weight: 600;
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
}

.pf-v5-c-label.pf-m-green {
  background-color: #d4edda;
  color: #155724;
  border-color: #c3e6cb;
}

.pf-v5-c-label.pf-m-red {
  background-color: #f8d7da;
  color: #721c24;
  border-color: #f5c6cb;
}

.pf-v5-c-label.pf-m-orange {
  background-color: #fff3cd;
  color: #856404;
  border-color: #ffeaa7;
}

.pf-v5-c-label.pf-m-grey {
  background-color: #e2e3e5;
  color: #383d41;
  border-color: #d6d8db;
}

/* Command column styling */
.command-column span {
  color: #6c757d;
  font-family: 'Courier New', monospace;
  font-size: 0.875rem;
}

/* Action button improvements */
.action-buttons .pf-v5-c-button.pf-m-small {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border-radius: 4px;
}

.action-buttons .pf-v5-c-button i {
  font-size: 0.75rem;
}

/* Button hover effects */
.pf-v5-c-button.pf-m-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 102, 204, 0.3);
}

.pf-v5-c-button.pf-m-warning:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(255, 193, 7, 0.3);
}

.pf-v5-c-button.pf-m-secondary:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(108, 117, 125, 0.3);
}

.pf-v5-c-button.pf-m-danger:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(220, 53, 69, 0.3);
}

.pf-v5-c-button:disabled {
  transform: none !important;
  box-shadow: none !important;
  opacity: 0.6;
  cursor: not-allowed;
}

/* Toggle icon hover effect */
.pf-v5-c-button.pf-m-plain:hover .pf-v5-c-table__toggle-icon {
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

/* Table responsive */
@media (max-width: 768px) {
  .action-buttons {
    flex-direction: column;
    gap: 0.125rem;
  }
  
  .command-column {
    width: 30%;
  }
  
  .pf-v5-c-table__th,
  .pf-v5-c-table__td {
    padding: 0.25rem;
    font-size: 0.875rem;
  }
  
  .action-buttons .pf-v5-c-button.pf-m-small {
    width: 1.75rem;
    height: 1.75rem;
  }
  
  .action-buttons .pf-v5-c-button i {
    font-size: 0.625rem;
  }
}

/* Loading state overlay */
.pf-v5-c-table-wrapper {
  position: relative;
}

.pf-v5-c-table-wrapper.loading::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  z-index: 10;
  pointer-events: none;
}
</style>