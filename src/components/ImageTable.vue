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
          <tr role="row">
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
              <strong>{{ image.name }}</strong>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td">
              <span>{{ image.created }}</span>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td size-column">
              <span>{{ image.size }}</span>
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
                  <i class="fas fa-play"></i>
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
        <h2 class="pf-v5-c-title pf-m-lg">{{ $t('noImagesFound') }}</h2>
        <div class="pf-v5-c-empty-state__body">
          {{ $t('createImagesMessage') }}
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
    }
  },
  emits: ['image-updated', 'error', 'success'],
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
      },
      immediate: true
    }
  },
  methods: {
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

<style scoped>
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

.detail-cell {
  padding: 1.5rem;
  border-bottom: 3px solid #007bff;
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

/* Page jump'ları önle */
.pf-v5-c-button:focus {
  outline: 2px solid #0066cc;
  outline-offset: 2px;
}

@media (max-width: 768px) {
  .action-buttons {
    flex-direction: column;
    gap: 0.125rem;
  }
  
  .size-column {
    width: 100px;
  }
}
</style>