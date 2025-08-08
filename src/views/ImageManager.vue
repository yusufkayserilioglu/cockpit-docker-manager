<template>
    <!-- Alert for errors -->
    <div v-if="error" class="alert-toast pf-v5-c-alert pf-m-danger">
      <div class="pf-v5-c-alert__icon">
        <i class="fas fa-exclamation-circle" aria-hidden="true"></i>
      </div>
      <p class="pf-v5-c-alert__title">
        <strong>Hata!</strong>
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

    <!-- Success Alert -->
    <div v-if="successMessage" class="alert-toast pf-v5-c-alert pf-m-success">
      <div class="pf-v5-c-alert__icon">
        <i class="fas fa-check-circle" aria-hidden="true"></i>
      </div>
      <p class="pf-v5-c-alert__title">
        <strong>Başarılı!</strong>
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
            Images
            <span class="pf-v5-c-badge pf-m-read pf-v5-u-ml-sm">
              {{ images?.length || 0 }}
            </span>
          </h2>
        </div>
        
        <div class="pf-v5-c-card__body" style="padding: 0;">
          <ImageTable
            v-if="images && cockpitService"
            :images="images"
            :loading="loading"
            :cockpit-service="cockpitService"
            @image-updated="handleImageUpdate"
            @error="handleError"
            @success="handleSuccess"
          />
          
          <div v-else-if="!cockpitService" class="pf-v5-c-empty-state pf-v5-u-p-lg">
            <div class="pf-v5-c-empty-state__content">
              <i class="fas fa-exclamation-triangle pf-v5-c-empty-state__icon"></i>
              <h2 class="pf-v5-c-title pf-m-lg">CockpitService başlatılamadı</h2>
              <div class="pf-v5-c-empty-state__body">
                Cockpit.js ortamı bulunamadı. Sayfayı yenilemeyi deneyin.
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
  emits: ['updated'],
  data() {
    return {
      images: [],
      loading: false,
      error: null,
      successMessage: null,
      cockpitService: null
    }
  },
  async mounted() {
    try {
      this.cockpitService = new CockpitService()      
      await this.loadImages()
    } catch (error) {
      this.error = `Uygulama başlatılamadı: ${error.message}`
      console.error('Initialization error:', error)
    }
  },
  methods: {
    async loadImages(silent = false) {
      if (!this.cockpitService) {
        this.error = 'CockpitService başlatılamadı'
        return
      }

      if (!silent) {
        this.loading = true
      }
      this.error = null
      
      try {
        const imageList = await this.cockpitService.getImages()
        const newImages = Array.isArray(imageList) ? imageList : []
        
        // Image listesini güncelle
        this.images = newImages
        
      } catch (error) {
        this.error = `Image'lar yüklenirken hata oluştu: ${error.message}`
        this.images = []
        console.error('Load images error:', error)
      } finally {
        this.loading = false
      }
    },

    async refreshImages() {
      // Global refresh için public metod
      await this.loadImages(false)
    },

    async handleImageUpdate() {
      // Image table'dan gelen güncellemeler için (sessiz güncelleme)
      this.successMessage = 'Image işlemi başarıyla tamamlandı'
      await this.loadImages(true) // silent = true
      this.clearSuccessAfterDelay()
      
      // Parent'a bildir
      this.$emit('updated')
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