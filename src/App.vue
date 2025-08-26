<template>
  <div id="app" class="pf-v5-c-page" :class="{ 'pf-theme-dark': isDarkTheme }">
    <main class="pf-v5-c-page__main">
      <section class="pf-v5-c-page__main-section pf-m-light">
        <div class="pf-v5-c-content">
          <div class="pf-v5-l-flex pf-v5-m-align-items-center pf-v5-u-w-100">
            <!-- Left side: Title -->
            <h1 class="pf-v5-c-title pf-v5-u-mb-0">{{ $t('dockerManagement') }}</h1>
            
            <!-- Right side: Global refresh button and last update -->
            <div class="pf-v5-l-flex pf-v5-m-align-items-center pf-v5-m-gap-sm pf-v5-u-ml-auto">
                              <!-- Search Bar -->
            <SearchBar 
              v-model="searchText"
              :results-count="searchResultsCount"
            />
              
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


      <!-- System Stats -->
      <div class="pf-v5-c-page__main-section pf-v5-u-pb-0 pf-v5-u-mb-0">
        <SystemStats />
      </div>

      <div class="pf-v5-c-page__main-section pf-v5-u-mt-0">
        <ContainerManager 
          ref="containerManager" 
          :hide-refresh-button="true"
          :search-text="searchText"
          @updated="handleContainerUpdate"
          @search-results="handleContainerSearchResults"
        />
        <ImageManager 
          ref="imageManager" 
          :hide-refresh-button="true"
          :search-text="searchText"
          @updated="handleImageUpdate"
          @search-results="handleImageSearchResults"
        />
      </div>

    </main>
  </div>
</template>

<script>
import ContainerManager from './views/ContainerManager.vue'
import ImageManager from './views/ImageManager.vue'
import SearchBar from './components/SearchBar.vue'
import SystemStats from './components/SystemStats.vue'

export default {
  name: 'App',
  components: {
    ContainerManager,
    ImageManager,
    SearchBar,
    SystemStats
  },
  // Dil değişikliklerini engelle
  watch: {
    '$i18n.locale': {
      handler(newLocale, oldLocale) {
        if (oldLocale !== undefined && this.languageInitialized && newLocale !== this.currentCockpitLanguage) {
          console.warn('Language change blocked:', newLocale, '->', this.currentCockpitLanguage);
          this.$nextTick(() => {
            this.$i18n.setLocale(this.currentCockpitLanguage, true);
          });
        }
      },
      immediate: false
    }
  },
  data() {
    return {
      globalLoading: false,
      lastUpdateTime: new Date(),
      successMessage: null,
      isDarkTheme: false,
      currentCockpitTheme: null,
      currentCockpitLanguage: null,
      languageInitialized: false,
      themeInitialized: false,
      // Tema izleme
      mediaQueryWatcher: null,
      handleStorageThemeChangeBound: null,
      // Arama işlevselliği
      searchText: '',
      searchResultsCount: { containers: 0, images: 0 }
    }
  },
  // Child component'lere tema ve dil bilgisini sağla
  provide() {
    return {
      getCockpitLanguage: () => this.currentCockpitLanguage,
      getCockpitTheme: () => this.currentCockpitTheme,
      // Reactive tema değişikliklerini dinleme
      onThemeChange: (callback) => {
        this.$watch('currentCockpitTheme', callback, { immediate: true });
      }
    }
  },
  methods: {
    // Cockpit'in dil ayarlarını al
    getCockpitLanguage() {
      try {
        // Cookie kontrolü
        const cookieNames = ['CockpitLang', 'cockpit-lang', 'language', 'locale'];
        for (const cookieName of cookieNames) {
          const language = this.getCookie(cookieName);
          if (language && language.length >= 2) {
            return language;
          }
        }
        
        // Parent document kontrolü
        try {
          const cockpitFrame = parent.document || document;
          const htmlElement = cockpitFrame.documentElement;
          const lang = htmlElement.getAttribute('lang');
          if (lang && lang.length >= 2) {
            return lang.split('-')[0].toLowerCase();
          }
        } catch (e) {
          // Parent access error - ignore
        }
        
        // LocalStorage kontrolü
        const storedLang = localStorage.getItem('app-language');
        if (storedLang && storedLang.length >= 2) {
          return storedLang;
        }
        
        // Browser dili
        const browserLang = navigator.language || navigator.userLanguage;
        return browserLang.split('-')[0].toLowerCase();
        
      } catch (error) {
        return 'en'; // Güvenli fallback
      }
    },

    // Cockpit'in tema ayarlarını al (shell:style'dan)
    getCockpitTheme() {
      try {
        const shellStyle = localStorage.getItem('shell:style');
        
        if (shellStyle) {
          try {
            const styleConfig = JSON.parse(shellStyle);
            
            if (styleConfig.theme === 'dark' || styleConfig.theme === 'light') {
              return styleConfig.theme;
            }
            
            if (styleConfig.appearance?.theme === 'dark' || styleConfig.appearance?.theme === 'light') {
              return styleConfig.appearance.theme;
            }
            
            if (styleConfig.colorScheme === 'dark' || styleConfig.colorScheme === 'light') {
              return styleConfig.colorScheme;
            }
          } catch (e) {
            console.debug('shell:style JSON parse error:', e);
          }
        }

        try {
          const cockpitFrame = parent.document || document;
          if (cockpitFrame.documentElement?.classList.contains('pf-theme-dark') || 
              cockpitFrame.body?.classList.contains('pf-theme-dark')) {
            return 'dark';
          }
        } catch (e) {
          console.debug('Parent document access error:', e);
        }

        if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
          return 'dark';
        }

        return 'light';
        
      } catch (error) {
        console.debug('Theme detection error:', error);
        return 'light';
      }
    },

    // Cookie okuma
    getCookie(cookieName) {
      try {
        const regex = new RegExp(`(^|;)\\s*${cookieName}\\s*=\\s*([^;]+)`);
        const match = document.cookie.match(regex);
        if (match?.[2]) {
          const value = decodeURIComponent(match[2]).trim();
          if (value && value !== 'undefined' && value !== 'null') {
            return value.split('-')[0].toLowerCase();
          }
        }
      } catch (e) {
        // Cookie read error - ignore
      }
      return null;
    },

    // Dil başlatma (sadece bir kez)
    initializeLanguage() {
      if (this.languageInitialized) return;

      const cockpitLang = this.getCockpitLanguage();
      const supportedLanguages = ['en', 'tr', 'de', 'fr', 'es'];
      const finalLang = supportedLanguages.includes(cockpitLang) ? cockpitLang : 'en';
      
      // Global değişken olarak sakla
      window.COCKPIT_LANGUAGE = finalLang;
      
      // i18n'i başlat ve kilitle
      if (this.$i18n) {
        this.$i18n.initializeFromApp(finalLang);
      }
      
      this.currentCockpitLanguage = finalLang;
      document.documentElement.lang = finalLang;
      
      try {
        localStorage.setItem('app-language', finalLang);
      } catch (e) {
        // Storage error - ignore
      }
      
      this.languageInitialized = true;
    },

    // Tema başlatma (sadece bir kez)
    initializeTheme() {
      if (this.themeInitialized) return;

      const cockpitTheme = this.getCockpitTheme();
      this.applyTheme(cockpitTheme);
      this.themeInitialized = true;
      
      // Tema izlemeyi başlat
      this.startThemeWatching();
    },

    // Temayı uygula
    applyTheme(theme) {
      const isDark = theme === 'dark';
      
      if (this.isDarkTheme !== isDark || this.currentCockpitTheme !== theme) {
        
        this.isDarkTheme = isDark;
        this.currentCockpitTheme = theme;
        
        if (isDark) {
          document.body.classList.add('pf-theme-dark');
          document.documentElement.setAttribute('data-theme', 'dark');
        } else {
          document.body.classList.remove('pf-theme-dark');
          document.documentElement.setAttribute('data-theme', 'light');
        }
                
        try {
          localStorage.setItem('app-theme', theme);
        } catch (e) {
          // Storage error - ignore
        }
      }
    },

    startThemeWatching() {
      
      // Storage değişikliklerini dinle (sadece shell:style)
      this.handleStorageThemeChangeBound = (e) => {
        if (e.key === 'shell:style' && e.newValue !== e.oldValue) {
          setTimeout(() => {
            const newTheme = this.getCockpitTheme();
            if (newTheme !== this.currentCockpitTheme) {
              this.applyTheme(newTheme);
            }
          }, 100);
        }
      };
      
      window.addEventListener('storage', this.handleStorageThemeChangeBound);
      
      // Sistem tema değişikliklerini de dinle (fallback)
      if (window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        this.mediaQueryWatcher = () => {
          setTimeout(() => {
            const newTheme = this.getCockpitTheme();
            if (newTheme !== this.currentCockpitTheme) {
              this.applyTheme(newTheme);
            }
          }, 100);
        };
        
        if (mediaQuery.addEventListener) {
          mediaQuery.addEventListener('change', this.mediaQueryWatcher);
        }
      }
    },

    // Storage tema değişikliklerini yakala
    handleStorageThemeChange(e) {
      if (['cockpit-theme', 'theme', 'app-theme', 'display-mode'].includes(e.key)) {
        setTimeout(() => {
          const newTheme = this.getCockpitTheme();
          if (newTheme !== this.currentCockpitTheme) {
            this.applyTheme(newTheme);
          }
        }, 100);
      }
    },

    // Parent document class değişikliklerini dinle
    startParentThemeWatcher() {
      try {
        const cockpitFrame = parent.document || document;
        const targetElements = [
          cockpitFrame.documentElement,
          cockpitFrame.body
        ].filter(el => el);

        if (window.MutationObserver && targetElements.length > 0) {
          const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
              if (mutation.type === 'attributes' && 
                  (mutation.attributeName === 'class' || mutation.attributeName === 'data-theme')) {
                setTimeout(() => {
                  const newTheme = this.getCockpitTheme();
                  if (newTheme !== this.currentCockpitTheme) {
                    this.applyTheme(newTheme);
                  }
                }, 50);
              }
            });
          });

          targetElements.forEach(element => {
            observer.observe(element, {
              attributes: true,
              attributeFilter: ['class', 'data-theme']
            });
          });

          // Observer'ı sakla (cleanup için)
          this.parentThemeObserver = observer;
        }
      } catch (e) {
        // Parent access error - ignore
        console.debug('Could not watch parent theme changes:', e);
      }
    },

    // Tema izlemeyi durdur
    stopThemeWatching() {
      
      // Storage listener'ı kaldır
      if (this.handleStorageThemeChangeBound) {
        window.removeEventListener('storage', this.handleStorageThemeChangeBound);
        this.handleStorageThemeChangeBound = null;
      }

      // Media query listener'ı kaldır
      if (this.mediaQueryWatcher && window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        if (mediaQuery.removeEventListener) {
          mediaQuery.removeEventListener('change', this.mediaQueryWatcher);
        }
        this.mediaQueryWatcher = null;
      }
    },

    // Uygulamayı başlat
    initializeApp() {  
      this.initializeLanguage();
      this.initializeTheme();
      
    },

    // Global refresh
    async handleRefresh() {
      this.globalLoading = true
      
      try {
        const promises = []
        
        if (this.$refs.containerManager) {
          promises.push(this.$refs.containerManager.refreshContainers())
        }
        
        if (this.$refs.imageManager) {
          promises.push(this.$refs.imageManager.refreshImages())
        }
        
        await Promise.all(promises)
        
        this.lastUpdateTime = new Date()
        this.successMessage = this.$t('refreshSuccess')
        this.clearSuccessAfterDelay()
        
      } catch (error) {
        console.error('Global refresh error:', error)
      } finally {
        this.globalLoading = false
      }
    },

    handleContainerUpdate() {
      this.lastUpdateTime = new Date()
    },

    handleImageUpdate() {
      this.lastUpdateTime = new Date()
    },

    // Arama sonuçları sayaçları
    handleContainerSearchResults(count) {
      this.searchResultsCount = { ...this.searchResultsCount, containers: count }
    },

    handleImageSearchResults(count) {
      this.searchResultsCount = { ...this.searchResultsCount, images: count }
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
      const currentLocale = this.currentCockpitLanguage || 'en'
      const localeString = currentLocale === 'tr' ? 'tr-TR' : 'en-US'
      return date.toLocaleTimeString(localeString)
    }
  },
  
  created() {
    // Sadece dili başlat, tema DOM gerektirir
    this.initializeLanguage();
  },
  
  mounted() {
    this.$nextTick(() => {
      this.initializeApp();
    });
  },
  
  beforeUnmount() {
    // Dil kilidini aç
    if (this.$i18n?.unlockLanguageChanges) {
      this.$i18n.unlockLanguageChanges();
    }
    
    // Tema izlemeyi durdur
    this.stopThemeWatching();
  }
}
</script>

<style>
/* Light Theme (Default) */
:root {
  --app-bg-color: #ffffff;
  --app-surface-color: #f8f9fa;
  --app-border-color: #e3e3e3;
  --app-text-color: #151515;
  --app-text-secondary: #6c757d;
  --app-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  --app-success-color: #3c8f3d;
  --app-success-bg: #d4edda;
}

/* Dark Theme Variables */
.pf-theme-dark {
  --app-bg-color: #1a1a1a;
  --app-surface-color: #2d2d2d;
  --app-border-color: #4a4a4a;
  --app-text-color: #f0f0f0;
  --app-text-secondary: #b0b0b0;
  --app-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  --app-success-color: #5cb85c;
  --app-success-bg: rgba(92, 184, 92, 0.1);
}

/* Global Dark Theme Styles */
.pf-theme-dark {
  background-color: var(--app-bg-color);
  color: var(--app-text-color);
}

.pf-theme-dark .pf-v5-c-page {
  background-color: var(--app-bg-color);
}

.pf-theme-dark .pf-v5-c-page__main-section {
  background-color: var(--app-bg-color);
}

.pf-theme-dark .pf-v5-c-content {
  color: var(--app-text-color);
}

.pf-theme-dark .pf-v5-c-title {
  color: var(--app-text-color);
}

.pf-theme-dark .pf-v5-c-button.pf-m-primary {
  background-color: #0066cc;
  border-color: #0066cc;
}

.pf-theme-dark .pf-v5-c-button.pf-m-primary:hover {
  background-color: #0052a3;
  border-color: #0052a3;
}

.pf-theme-dark .pf-v5-c-button.pf-m-plain {
  color: var(--app-text-color);
}

.pf-theme-dark .pf-v5-c-button.pf-m-plain:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.pf-theme-dark .pf-v5-c-timestamp {
  color: var(--app-text-secondary);
}

/* Alert Dark Theme */
.pf-theme-dark .pf-v5-c-alert.pf-m-success {
  background-color: var(--app-success-bg);
  border-color: var(--app-success-color);
  color: var(--app-text-color);
}

.pf-theme-dark .pf-v5-c-alert.pf-m-success .pf-v5-c-alert__icon {
  color: var(--app-success-color);
}

/* Dark Theme for Cards and Surfaces */
.pf-theme-dark .pf-v5-c-card {
  background-color: var(--app-surface-color);
  border-color: var(--app-border-color);
  color: var(--app-text-color);
}

.pf-theme-dark .pf-v5-c-table {
  background-color: var(--app-surface-color);
  color: var(--app-text-color);
}

.pf-theme-dark .pf-v5-c-table th,
.pf-theme-dark .pf-v5-c-table td {
  border-color: var(--app-border-color);
  color: var(--app-text-color);
}

.pf-theme-dark .pf-v5-c-table thead th {
  background-color: rgba(255, 255, 255, 0.05);
}

/* Input Dark Theme */
.pf-theme-dark .pf-v5-c-form-control {
  background-color: var(--app-surface-color);
  border-color: var(--app-border-color);
  color: var(--app-text-color);
}

.pf-theme-dark .pf-v5-c-form-control:focus {
  border-color: #0066cc;
  box-shadow: 0 0 0 1px #0066cc;
}

/* Loading Spinner Dark Theme */
.pf-theme-dark .fa-spin {
  color: var(--app-text-color);
}

/* Scrollbar Dark Theme */
.pf-theme-dark ::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.pf-theme-dark ::-webkit-scrollbar-track {
  background-color: var(--app-surface-color);
}

.pf-theme-dark ::-webkit-scrollbar-thumb {
  background-color: var(--app-border-color);
  border-radius: 4px;
}

.pf-theme-dark ::-webkit-scrollbar-thumb:hover {
  background-color: #666;
}
</style>

<style scoped>

/* Toast Alert Styles - Floating at top right */
.alert-toast {
  position: fixed;
  top: 80px;
  right: 20px;
  z-index: 9999;
  min-width: 350px;
  max-width: 450px;
  box-shadow: var(--app-shadow);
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
  color: var(--app-text-secondary);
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