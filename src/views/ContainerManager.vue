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
              {{ containers?.length || 0 }}
            </span>
          </h2>
        </div>
        
        <div class="pf-v5-c-card__body" style="padding: 0;">
          <ContainerTable
            v-if="containers && cockpitService"
            :containers="containers"
            :loading="loading"
            :cockpit-service="cockpitService"
            @container-updated="handleContainerUpdate"
            @error="handleError"
            @success="handleSuccess"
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
import ContainerTable from '@/components/ContainerTable.vue'
import { CockpitService } from '@/services/cockpitService.js'

export default {
  name: 'ContainerManager',
  components: {
    ContainerTable
  },
  emits: ['updated'],
  data() {
    return {
      containers: [],
      loading: false,
      error: null,
      successMessage: null,
      cockpitService: null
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

/* Toast Alert Styles - Floating top right */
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
</style>