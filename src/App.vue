<template>
  <div id="app" class="pf-v5-c-page">
    <main class="pf-v5-c-page__main">
      <section class="pf-v5-c-page__main-section pf-m-light">
        <div class="pf-v5-c-content">
          <div class="pf-v5-l-flex pf-v5-m-align-items-center pf-v5-u-w-100">
            <!-- Left side: Title -->
            <h1 class="pf-v5-c-title pf-v5-u-mb-0">{{ $t('dockerManagement') }}</h1>
            
            <!-- Right side: Global refresh button and last update -->
            <div class="pf-v5-l-flex pf-v5-m-align-items-center pf-v5-m-gap-sm pf-v5-u-ml-auto">
              <button 
                class="pf-v5-c-button pf-m-primary" 
                type="button" 
                @click.prevent="handleRefresh" 
                :disabled="globalLoading"
              >
                <i class="fas fa-sync-alt pf-v5-u-mr-xs" :class="{ 'fa-spin': globalLoading }"></i>
                {{ $t('refreshAll') }}
              </button>
              <div class="pf-v5-c-timestamp pf-v5-u-mr-sm" v-if="lastUpdateTime">
                {{ $t('lastUpdate') }}: {{ formatTime(lastUpdateTime) }}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Success Alert - Global -->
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

      <div class="pf-v5-c-page__main-section">
        <ContainerManager 
          ref="containerManager" 
          :hide-refresh-button="true"
          @updated="handleContainerUpdate"
        />
        <ImageManager 
          ref="imageManager" 
          :hide-refresh-button="true"
          @updated="handleImageUpdate"
        />
      </div>

    </main>
  </div>
</template>

<script>
import ContainerManager from './views/ContainerManager.vue'
import ImageManager from './views/ImageManager.vue'

export default {
  name: 'App',
  components: {
    ContainerManager,
    ImageManager
  },
  data() {
    return {
      globalLoading: false,
      lastUpdateTime: new Date(),
      successMessage: null
    }
  },
  methods: {
    async handleRefresh() {
      this.globalLoading = true
      
      try {
        // Refresh both in parallel
        const promises = []
        
        if (this.$refs.containerManager) {
          promises.push(this.$refs.containerManager.refreshContainers())
        }
        
        if (this.$refs.imageManager) {
          promises.push(this.$refs.imageManager.refreshImages())
        }
        
        await Promise.all(promises)
        
        // Update the time
        this.lastUpdateTime = new Date()
        
        // Show success message
        this.successMessage = this.$t('refreshSuccess')
        this.clearSuccessAfterDelay()
        
      } catch (error) {
        console.error('Global refresh error:', error)
        // Component-specific error messages will be displayed
      } finally {
        this.globalLoading = false
      }
    },

    handleContainerUpdate() {
      // Update global time when container is updated
      this.lastUpdateTime = new Date()
    },

    handleImageUpdate() {
      // Update global time when image is updated
      this.lastUpdateTime = new Date()
    },

    clearSuccess() {
      this.successMessage = null
    },

    clearSuccessAfterDelay() {
      setTimeout(() => {
        this.successMessage = null
      }, 3000)
    },
    
    formatTime(date) {
      // Format time based on current locale
      const currentLocale = this.$i18n.locale || 'en'
      const localeString = currentLocale === 'tr' ? 'tr-TR' : 'en-US'
      return date.toLocaleTimeString(localeString)
    }
  },
  mounted() {
    // Language watching is now handled automatically by the i18n plugin
    // Force a re-render when locale changes
    if (this.$i18n && this.$i18n.watchLocale) {
      this.$i18n.watchLocale(() => {
        this.$forceUpdate()
      })
    }
  },
  beforeUnmount() {
    // Cleanup is handled by the i18n plugin
  }
}
</script>

<style scoped>
.pf-v5-c-page__main-section {
  padding: 1.5rem;
}

/* Toast Alert Styles - Floating at top right */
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

.fa-spin {
  animation: fa-spin 2s infinite linear;
}

@keyframes fa-spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.pf-v5-c-timestamp {
  color: #6c757d;
  font-size: 0.875rem;
  font-style: italic;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .pf-v5-l-flex {
    flex-direction: column;
    align-items: flex-start !important;
  }
  
  .pf-v5-c-timestamp {
    margin-top: 0.5rem;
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
}
</style>