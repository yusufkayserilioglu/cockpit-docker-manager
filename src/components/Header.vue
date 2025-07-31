<template>
  <header class="pf-v5-c-masthead">
    <span class="pf-v5-c-masthead__toggle">
      <button
        class="pf-v5-c-button pf-m-plain"
        type="button"
        aria-label="Global navigation"
      >
        <i class="fas fa-bars" aria-hidden="true"></i>
      </button>
    </span>
    <div class="pf-v5-c-masthead__main">
      <a class="pf-v5-c-masthead__brand" href="#">
        <div class="brand-container">
          <div class="brand-icon">🐳</div>
          <span class="brand-text">
            Container Manager
          </span>
        </div>
      </a>
    </div>
    <div class="pf-v5-c-masthead__content">
      <div class="pf-v5-c-toolbar pf-v5-c-toolbar--full-height">
        <div class="pf-v5-c-toolbar__content">
          <div class="pf-v5-c-toolbar__group pf-v5-c-toolbar__group--align-right">
            <div class="pf-v5-c-toolbar__item">
              <span class="pf-v5-c-label pf-m-compact" :class="cockpitStatusClass">
                <span class="pf-v5-c-label__content">
                  <span class="pf-v5-c-label__icon">
                    <i 
                      class="fas"
                      :class="cockpitStatusIcon"
                      aria-hidden="true"
                    ></i>
                  </span>
                  <span class="pf-v5-c-label__text">{{ cockpitStatusText }}</span>
                </span>
              </span>
            </div>
            <div class="pf-v5-c-toolbar__item">
              <button
                class="pf-v5-c-button pf-m-primary"
                type="button"
                @click="handleRefresh"
                :disabled="isRefreshing"
              >
                <i 
                  class="fas fa-sync pf-v5-u-mr-sm" 
                  :class="{ 'fa-spin': isRefreshing }"
                  aria-hidden="true"
                ></i>
                {{ isRefreshing ? 'Yenileniyor...' : 'Tümünü Yenile' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: 'Header',
  emits: ['refresh'],
  data() {
    return {
      isRefreshing: false
    }
  },
  computed: {
    cockpitAvailable() {
      return typeof window !== 'undefined' && window.cockpit
    },
    
    cockpitStatusClass() {
      return this.cockpitAvailable ? 'pf-m-green' : 'pf-m-red'
    },
    
    cockpitStatusIcon() {
      return this.cockpitAvailable ? 'fa-check-circle' : 'fa-exclamation-triangle'
    },
    
    cockpitStatusText() {
      return this.cockpitAvailable ? 'Cockpit.js Aktif' : 'Cockpit.js Yok'
    }
  },
  methods: {
    async handleRefresh() {
      this.isRefreshing = true
      this.$emit('refresh')
      
      // Minimum 1 saniye bekle ki kullanıcı loading görsün
      setTimeout(() => {
        this.isRefreshing = false
      }, 1000)
    }
  }
}
</script>

<style scoped>
.brand-container {
  display: flex;
  align-items: center;
  text-decoration: none;
}

.brand-icon {
  font-size: 2rem;
  margin-right: 0.75rem;
}

.brand-text {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--pf-v5-global--Color--light-100);
}

.fa-spin {
  animation: fa-spin 1s infinite linear;
}

@keyframes fa-spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .brand-text {
    display: none;
  }
  
  .brand-icon {
    margin-right: 0;
  }
  
  .pf-v5-c-toolbar__item:first-child {
    display: none;
  }
}
</style>