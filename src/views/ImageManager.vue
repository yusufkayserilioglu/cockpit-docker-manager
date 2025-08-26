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

    <!-- Images Section -->
    <section class="pf-v5-c-page__main-section">
      <div class="pf-v5-c-card">
        <div class="pf-v5-c-card__title">
          <h2 class="pf-v5-c-title pf-m-xl">
            <i class="fas fa-layer-group pf-v5-u-mr-sm"></i>
            {{ $t('images') }}
            <span class="pf-v5-c-badge pf-m-read pf-v5-u-ml-sm">
              {{ filteredImages?.length || 0 }}
            </span>
            <span v-if="searchText && filteredImages?.length !== images?.length" class="pf-v5-c-badge pf-m-unread pf-v5-u-ml-xs">
              / {{ images?.length || 0 }}
            </span>
          </h2>
        </div>
        
        <div class="pf-v5-c-card__body" style="padding: 0;">
          <ImageTable
            v-if="images && cockpitService"
            :images="filteredImages"
            :loading="loading"
            :cockpit-service="cockpitService"
            :search-text="searchText"
            @image-updated="handleImageUpdate"
            @error="handleError"
            @success="handleSuccess"
            @search-results="handleSearchResults"
          />
          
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
import ImageTable from '@/components/ImageTable.vue'
import { CockpitService } from '@/services/cockpitService.js'

export default {
  name: 'ImageManager',
  components: {
    ImageTable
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
      images: [],
      loading: false,
      error: null,
      successMessage: null,
      cockpitService: null
    }
  },
  computed: {
    filteredImages() {
      if (!this.images || !Array.isArray(this.images)) {
        return []
      }
      
      if (!this.searchText || !this.searchText.trim()) {
        return this.images
      }
      
      const searchTerm = this.searchText.toLowerCase().trim()
      
      return this.images.filter(image => {
        return image.name?.toLowerCase().includes(searchTerm) ||
               image.created?.toLowerCase().includes(searchTerm) ||
               image.size?.toLowerCase().includes(searchTerm)
      })
    }
  },
  watch: {
    filteredImages: {
      handler(newFilteredImages) {
        // Emit search results count
        this.$emit('search-results', newFilteredImages?.length || 0)
      },
      immediate: true
    }
  },
  async mounted() {
    try {
      this.cockpitService = new CockpitService()      
      await this.loadImages()
    } catch (error) {
      this.error = `${this.$t('applicationStartError')}: ${error.message}`
    }
  },
  methods: {
    async loadImages(silent = false) {
      if (!this.cockpitService) {
        this.error = this.$t('cockpitServiceNotStarted')
        return
      }

      if (!silent) {
        this.loading = true
      }
      this.error = null
      
      try {
        const imageList = await this.cockpitService.getImages()
        const newImages = Array.isArray(imageList) ? imageList : []
        
        // Update image list
        this.images = newImages
        
      } catch (error) {
        this.error = `${this.$t('imagesLoadError')}: ${error.message}`
        this.images = []
      } finally {
        this.loading = false
      }
    },

    async refreshImages() {
      // Public method for global refresh
      await this.loadImages(false)
    },

    async handleImageUpdate() {
      // For updates coming from image table (silent update)
      this.successMessage = this.$t('imageOperationSuccess')
      await this.loadImages(true) // silent = true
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
/* ImageManager.vue için Dark Theme CSS */

/* Dark Theme Page Section */
.pf-theme-dark .pf-v5-c-page__main-section {
  background-color: transparent;
}

/* Dark Theme Card */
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

/* Dark Theme Badge */
.pf-theme-dark .pf-v5-c-badge.pf-m-read {
  background-color: rgba(14, 165, 233, 0.2);
  color: #60a5fa;
  border: 1px solid #0ea5e9;
}

.pf-theme-dark .pf-v5-c-badge.pf-m-blue {
  background-color: rgba(59, 130, 246, 0.2);
  color: #93c5fd;
  border: 1px solid #3b82f6;
}

/* Dark Theme Alert Toasts */
.pf-theme-dark .alert-toast.pf-v5-c-alert.pf-m-danger {
  background-color: rgba(220, 38, 38, 0.15);
  border-color: #dc2626;
  color: var(--app-text-color, #f0f0f0);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}

.pf-theme-dark .alert-toast.pf-v5-c-alert.pf-m-success {
  background-color: rgba(34, 197, 94, 0.15);
  border-color: #22c55e;
  color: var(--app-text-color, #f0f0f0);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}

.pf-theme-dark .pf-v5-c-alert.pf-m-danger .pf-v5-c-alert__icon {
  color: #f87171;
}

.pf-theme-dark .pf-v5-c-alert.pf-m-success .pf-v5-c-alert__icon {
  color: #4ade80;
}

.pf-theme-dark .pf-v5-c-alert__title {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-alert__description {
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Alert Action Button */
.pf-theme-dark .pf-v5-c-alert__action .pf-v5-c-button.pf-m-plain {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .pf-v5-c-alert__action .pf-v5-c-button.pf-m-plain:hover {
  color: var(--app-text-color, #f0f0f0);
  background-color: rgba(255, 255, 255, 0.1);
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

.pf-theme-dark .fa-exclamation-triangle {
  color: #f59e0b;
}

.pf-theme-dark .fa-layer-group {
  color: #06b6d4;
}
</style>

<style scoped>
.pf-v5-c-page__main-section {
  padding: 1.5rem;
}

/* Toast Alert Styles - Sağ üstte floating */
.alert-toast {
  position: fixed;
  top: 80px;
  right: 20px;
  z-index: 9999;
  min-width: 350px;
  max-width: 450px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: slideInFromRight 0.4s ease-out;
}

/* Alert animasyonları */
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

/* Badge styling for search results */
.pf-v5-c-badge.pf-m-blue {
  background-color: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
  border: 1px solid #3b82f6;
  font-size: 0.75rem;
  font-weight: 500;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .pf-v5-c-page__main-section {
    padding: 1rem;
  }

  /* Mobile alert ayarları */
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
</style>