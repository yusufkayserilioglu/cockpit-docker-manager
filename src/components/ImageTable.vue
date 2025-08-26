<template>
  <div class="pf-v5-c-table-wrapper">
    <div v-if="loading" class="pf-v5-c-empty-state pf-v5-u-p-lg">
      <div class="pf-v5-c-empty-state__content">
        <div class="pf-v5-c-spinner pf-m-xl">
          <span class="pf-v5-c-spinner__clipper"></span>
          <span class="pf-v5-c-spinner__lead-ball"></span>
          <span class="pf-v5-c-spinner__tail-ball"></span>
        </div>
        <h2 class="pf-v5-c-title pf-m-lg">{{ $t('imagesLoading') }}</h2>
      </div>
    </div>

    <table v-else class="pf-v5-c-table pf-m-grid-md" role="grid">
      <thead>
        <tr role="row">
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-10">
            <span class="pf-v5-screen-reader">{{ $t('expandCollapse') }}</span>
          </th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th">{{ $t('name') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-15">{{ $t('created') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th size-column">{{ $t('size') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-15">{{ $t('actions') }}</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <template v-for="image in (images || [])" :key="image.id || image.name">
          <!-- Main image row -->
          <tr role="row" :class="{ 'search-highlight': isSearchMatch(image) }">
            <td role="gridcell" class="pf-v5-c-table__td pf-v5-c-table__toggle">
              <button
                class="pf-v5-c-button pf-m-plain"
                type="button"
                @click.prevent="toggleDetails(image.id)"
                :aria-expanded="openDetails[image.id]"
              >
                <div class="pf-v5-c-table__toggle-icon" :class="{ 'rotated': openDetails[image.id] }">
                  <i class="fas fa-angle-down" aria-hidden="true"></i>
                </div>
              </button>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td">
              <strong v-html="highlightSearchTerm(image.name)"></strong>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td">
              <span v-html="highlightSearchTerm(image.created)"></span>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td size-column">
              <span v-html="highlightSearchTerm(image.size)"></span>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td">
              <div class="action-buttons">
                <button 
                  class="pf-v5-c-button pf-m-primary pf-m-small"
                  type="button"
                  @click.prevent="runImage(image)"
                  :disabled="actionLoading[image.id]"
                  :title="$t('runImage')"
                >
                  <i class="fas fa-play pf-v5-u-mr-sm"></i>
                  {{ $t('run') }}
                </button>
                
                <button 
                  class="pf-v5-c-button pf-m-danger pf-m-small"
                  type="button"
                  @click.prevent="removeImage(image)"
                  :disabled="actionLoading[image.id]"
                  :title="$t('removeImage')"
                >
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
          
          <!-- Detail row -->
          <tr v-if="openDetails[image.id]" class="detail-row">
            <td colspan="5" class="detail-cell">
              <ImageDetails
                :image="image"
                :cockpit-service="cockpitService"
                @loading="(loading) => updateActionLoading(image.id, loading)"
                @success="(message) => $emit('success', message)"
                @error="(message) => $emit('error', message)"
              />
            </td>
          </tr>
        </template>
      </tbody>
    </table>

    <div v-if="!loading && (!images || images.length === 0)" class="pf-v5-c-empty-state">
      <div class="pf-v5-c-empty-state__content">
        <i class="fas fa-layer-group pf-v5-c-empty-state__icon" aria-hidden="true"></i>
        <h2 class="pf-v5-c-title pf-m-lg">
          {{ searchText ? $t('noSearchResults') : $t('noImagesFound') }}
        </h2>
        <div class="pf-v5-c-empty-state__body">
          <span v-if="searchText">
            <strong>"{{ searchText }}"</strong> {{ $t('searchTermNotFound') }}
          </span>
          <span v-else>
            {{ $t('createImagesMessage') }}
          </span>
        </div>
      </div>
    </div>

    <!-- Run Image Modal -->
    <RunImageModal
      :visible="runModalVisible"
      :image="selectedImage"
      :cockpit-service="cockpitService"
      :available-containers="availableContainers"
      @close="closeRunModal"
      @success="handleRunSuccess"
      @error="handleRunError"
    />
  </div>
</template>

<script>
import ImageDetails from '@/components/ImageDetails.vue'
import RunImageModal from '@/components/RunImageModal.vue'

export default {
  name: 'ImageTable',
  components: {
    ImageDetails,
    RunImageModal
  },
  props: {
    images: {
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
  emits: ['image-updated', 'error', 'success', 'search-results'],
  data() {
    return {
      openDetails: {},
      actionLoading: {},
      savedScrollY: 0,
      runModalVisible: false,
      selectedImage: null,
      availableContainers: []
    }
  },
  watch: {
    images: {
      handler(newImages, oldImages) {
        // When image list changes, clean up actionLoading for missing images only
        if (oldImages && newImages) {
          const newIds = newImages.map(i => i.id)
          const cleanedActionLoading = {}
          
          // Keep loading state only for images that still exist
          Object.keys(this.actionLoading).forEach(imageId => {
            if (newIds.includes(imageId)) {
              cleanedActionLoading[imageId] = this.actionLoading[imageId]
            }
          })
          
          this.actionLoading = cleanedActionLoading
          
          // If image details are open and image still exists, keep them open
          const openDetailsKeys = Object.keys(this.openDetails).filter(key => this.openDetails[key])
          const newOpenDetails = {}
          
          openDetailsKeys.forEach(imageId => {
            // Keep details open if image still exists in list
            if (newImages.some(image => image.id === imageId)) {
              newOpenDetails[imageId] = true
            }
          })
          
          this.openDetails = newOpenDetails
        }

        // Emit search results count
        this.$emit('search-results', newImages?.length || 0)
      },
      immediate: true
    }
  },
  methods: {
    isSearchMatch(image) {
      if (!this.searchText) return false
      
      const searchTerm = this.searchText.toLowerCase().trim()
      return image.name?.toLowerCase().includes(searchTerm) ||
             image.created?.toLowerCase().includes(searchTerm) ||
             image.size?.toLowerCase().includes(searchTerm)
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

    toggleDetails(imageId) {
      // Save scroll position
      this.savedScrollY = window.scrollY
      
      // Use spread operator for Vue 3 reactivity
      if (this.openDetails[imageId]) {
        this.openDetails = { ...this.openDetails, [imageId]: false }
      } else {
        // Close all details first (only one detail open at a time)
        this.openDetails = { [imageId]: true }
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
        
        // Triple check - final verification after 100ms
        setTimeout(() => {
          if (window.scrollY !== this.savedScrollY) {
            window.scrollTo({ top: this.savedScrollY, behavior: 'instant' })
          }
        }, 100)
      })
    },

    async runImage(image) {
      try {
        // Load available containers
        await this.loadAvailableContainers()
        
        // Open modal
        this.selectedImage = image
        this.runModalVisible = true
      } catch (error) {
        this.showError(this.$t('containerListLoadError') + ': ' + error.message)
      }
    },

    async loadAvailableContainers() {
      try {
        this.availableContainers = await this.cockpitService.getRunningContainers()
      } catch (error) {
        this.availableContainers = []
      }
    },

    closeRunModal() {
      this.runModalVisible = false
      this.selectedImage = null
    },

    handleRunSuccess(message) {
      this.$emit('success', message)
      this.closeRunModal()
      // Update container list
      this.$emit('image-updated')
    },

    handleRunError(message) {
      this.$emit('error', message)
    },

    async removeImage(image) {
      const confirmMessage = `${image.name} ${this.$t('confirmImageRemove')}`
      if (confirm(confirmMessage)) {
        this.savedScrollY = window.scrollY
        this.actionLoading = { ...this.actionLoading, [image.id]: true }
        try {
          await this.cockpitService.removeImage(image.id)
          this.$emit('image-updated')
        } catch (error) {
          this.showError(this.$t('removeError') + ': ' + error.message)
        } finally {
          this.actionLoading = { ...this.actionLoading, [image.id]: false }
          this.preserveScroll()
        }
      }
    },

    updateActionLoading(imageId, loading) {
      this.actionLoading = { ...this.actionLoading, [imageId]: loading }
    },

    showError(message) {
      // Send error to parent component
      this.$emit('error', message)
    }
  }
}
</script>

<style>
/* ImageTable.vue için Dark Theme CSS - Sadece Image-specific elemanlar */

/* Dark Theme Image Table Icon */
.pf-theme-dark .fa-layer-group {
  color: #06b6d4;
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

/* Dark Theme Empty State Secondary */
.pf-theme-dark .pf-v5-c-empty-state__secondary {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .pf-v5-c-button.pf-m-link {
  color: #60a5fa;
}

.pf-theme-dark .pf-v5-c-button.pf-m-link:hover {
  color: #93c5fd;
}
</style>

<style scoped>
/* Image Table Column Sizing */
.size-column {
  width: 120px;
}

/* Tüm scroll hareketlerini kontrol altına al */
html {
  scroll-behavior: auto !important; /* Hiçbir smooth scroll yok */
}

body {
  scroll-behavior: auto !important;
}

/* Image tablosundaki ani görsel değişiklikleri engelle */
.pf-v5-c-table tbody tr {
  transition: none !important; /* Hiçbir transition yok */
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
  justify-content: center;
}

.action-buttons .pf-v5-c-button {
  min-width: 5rem;
  padding: 0.25rem 0.5rem;
}

.pf-v5-c-table__td:last-child {
  text-align: center;
}

/* Actions sütunu başlığını da sağa yasla */
.pf-v5-c-table__th:last-child {
  text-align: center;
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
  
  .size-column {
    width: 100px;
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