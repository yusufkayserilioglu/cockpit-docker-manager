<template>
  <div id="app" class="pf-v5-c-page" :class="{ 'pf-theme-dark': isDarkTheme }" :key="templateKey">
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
  // i18n locale değişikliklerini dinle ve template'ı güncelle
  watch: {
    '$i18n.locale': {
      handler(newLocale) {
        // Locale değiştiğinde template'ı yeniden render et
        this.$nextTick(() => {
          this.templateKey = Date.now();
        });
        console.log('Template updated for locale:', newLocale);
      },
      immediate: false
    }
  },
  data() {
    return {
      globalLoading: false,
      lastUpdateTime: new Date(),
      successMessage: null,
      themeCheckInterval: null,
      isDarkTheme: false,
      currentCockpitTheme: null,
      currentCockpitLanguage: null,
      // Template'ın reactive güncellenmesi için
      templateKey: 0
    }
  },
  // Child componentlere fonksiyonları provide et
  provide() {
    return {
      getCockpitLanguage: () => this.currentCockpitLanguage || this.getCockpitLanguage(),
      getCockpitTheme: () => this.currentCockpitTheme || this.getCockpitTheme()
    }
  },
  methods: {
    // Cockpit'in dil cookie'sini okuma (basit)
    getCockpitLanguage() {
      // Cockpit'in kullandığı cookie isimleri
      const cookieNames = ['CockpitLang', 'cockpit-lang', 'language', 'locale'];
      
      for (const cookieName of cookieNames) {
        const language = this.getCookie(cookieName);
        if (language) {
          console.log(`Found language from cookie ${cookieName}:`, language);
          return language;
        }
      }
      
      // Cookie bulunamazsa tarayıcı dilini kullan
      const browserLang = this.getBrowserLanguage();
      console.log('Using browser language:', browserLang);
      return browserLang;
    },

    // Cockpit'in tema ayarlarını algılama
    getCockpitTheme() {
      // 1. Cockpit'in HTML element'ine bakarak tema algıla
      const cockpitFrame = parent.document || document;
      const htmlElement = cockpitFrame.documentElement || cockpitFrame.querySelector('html');
      const bodyElement = cockpitFrame.body || cockpitFrame.querySelector('body');
      
      // pf-theme-dark class'ını kontrol et
      if (htmlElement && htmlElement.classList.contains('pf-theme-dark')) {
        return 'dark';
      }
      if (bodyElement && bodyElement.classList.contains('pf-theme-dark')) {
        return 'dark';
      }

      // 2. localStorage'dan tema bilgisini oku
      const themeStorage = this.getStorageTheme();
      if (themeStorage) {
        return themeStorage;
      }

      // 3. Cockpit'in muhtemel cookie'lerini kontrol et
      const themeCookieNames = ['cockpit-theme', 'theme', 'display-mode'];
      for (const cookieName of themeCookieNames) {
        const theme = this.getCookie(cookieName);
        if (theme && (theme === 'dark' || theme === 'light')) {
          return theme;
        }
      }

      // 4. CSS media query ile sistem temasını kontrol et
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }

      return 'light'; // Varsayılan
    },

    // localStorage'dan tema bilgisini oku
    getStorageTheme() {
      const storageKeys = ['cockpit-theme', 'theme', 'display-mode', 'colorMode', 'themeMode'];
      
      for (const key of storageKeys) {
        try {
          const stored = localStorage.getItem(key);
          if (stored && (stored === 'dark' || stored === 'light' || stored.includes('dark'))) {
            return stored.includes('dark') ? 'dark' : 'light';
          }
        } catch (e) {
          // localStorage erişim hatası
          console.debug('LocalStorage access denied:', e);
        }
      }
      return null;
    },

    getCookie(cookieName) {
      const regex = new RegExp(`(^|;)\\s*${cookieName}\\s*=\\s*([^;]+)`);
      const cookieMatch = document.cookie.match(regex);
      if (cookieMatch) {
        const cookieValue = decodeURIComponent(cookieMatch[2]);
        // Dil kodunun sadece ilk kısmını al (örn: "tr-TR" -> "tr")
        const languagePart = cookieValue.split('-')[0].toLowerCase();
        return languagePart;
      } else {
        return null; // No Cookies
      }
    },

    getBrowserLanguage() {
      // Tarayıcı dilini al
      const browserLang = navigator.language || navigator.userLanguage;
      return browserLang.split('-')[0].toLowerCase();
    },

    // Dil değişikliğini uygula
    applyLanguageChange(newLang) {
      // Desteklenen dilleri kontrol et (i18n konfigürasyonunuza göre ayarlayın)
      const supportedLanguages = ['en', 'tr']; // Desteklediğiniz dilleri buraya ekleyin
      
      // Eğer dil destekleniyorsa
      if (supportedLanguages.includes(newLang)) {
        if (this.$i18n && this.$i18n.locale !== newLang) {
          this.$i18n.locale = newLang;
          console.log(`Language changed to: ${newLang}`);
          
          // Güncel dil bilgisini sakla
          this.currentCockpitLanguage = newLang;
          
          // HTML lang attribute'unu da güncelle
          document.documentElement.lang = newLang;
          
          // Gerekirse localStorage'a da kaydet (yedek için)
          localStorage.setItem('app-language', newLang);
        }
      } else {
        // Desteklenmeyen dil için varsayılan dili kullan
        const defaultLang = 'en';
        if (this.$i18n && this.$i18n.locale !== defaultLang) {
          this.$i18n.locale = defaultLang;
          this.currentCockpitLanguage = defaultLang;
          document.documentElement.lang = defaultLang;
          localStorage.setItem('app-language', defaultLang);
        }
      }
    },

    // Tema değişikliğini uygula
    applyThemeChange(newTheme) {
      const isDark = newTheme === 'dark';
      
      if (this.isDarkTheme !== isDark) {
        this.isDarkTheme = isDark;
        this.currentCockpitTheme = newTheme;
        
        // Body class'ını da güncelle
        if (isDark) {
          document.body.classList.add('pf-theme-dark');
          document.documentElement.setAttribute('data-theme', 'dark');
        } else {
          document.body.classList.remove('pf-theme-dark');
          document.documentElement.setAttribute('data-theme', 'light');
        }
        
        console.log(`Theme changed to: ${newTheme}`);
        
        // localStorage'a da kaydet (yedek için)
        localStorage.setItem('app-theme', newTheme);
      }
    },

    // Mount öncesinde dil ayarını yap
    initializeLanguageEarly() {
      const cockpitLang = this.getCockpitLanguage();
      console.log('Early language initialization:', cockpitLang);
      if (cockpitLang) {
        this.currentCockpitLanguage = cockpitLang;
        // Sadece i18n locale'i değiştir, template henüz render olmadı
        if (this.$i18n && this.$i18n.locale !== cockpitLang) {
          this.$i18n.locale = cockpitLang;
          console.log(`Early language set to: ${cockpitLang}`);
          
          // HTML lang attribute'unu da güncelle
          document.documentElement.lang = cockpitLang;
          localStorage.setItem('app-language', cockpitLang);
        }
      }
    },

    // Sayfa açılışında dil ayarını uygula (sadece bir kez)
    initializeLanguage() {
      const cockpitLang = this.getCockpitLanguage();
      console.log('Initializing language:', cockpitLang);
      if (cockpitLang) {
        this.currentCockpitLanguage = cockpitLang;
        this.applyLanguageChange(cockpitLang);
        
        // İlk açılışta da template'ı yeniden render et
        this.$nextTick(() => {
          this.templateKey = Date.now();
          console.log('Template re-rendered for initial language:', cockpitLang);
        });
      }
    },

    // Sayfa açılışında tema ayarını uygula (sadece bir kez)
    initializeTheme() {
      const cockpitTheme = this.getCockpitTheme();
      console.log('Initializing theme:', cockpitTheme);
      if (cockpitTheme) {
        this.currentCockpitTheme = cockpitTheme;
        this.applyThemeChange(cockpitTheme);
      }
    },

    // Sadece tema izlemeyi başlat (dil değil)
    startWatching() {
      // Tema ayarını yap (dil zaten created()'da yapıldı)
      this.initializeTheme();
      
      // Sadece tema değişikliklerini izle
      this.themeCheckInterval = setInterval(() => {
        const currentTheme = this.getCockpitTheme();
        if (currentTheme && currentTheme !== this.currentCockpitTheme) {
          this.currentCockpitTheme = currentTheme;
          this.applyThemeChange(currentTheme);
        }
        
        // Dil değişikliklerini de kontrol et (runtime değişiklikler için)
        const currentLang = this.getCockpitLanguage();
        if (currentLang && currentLang !== this.currentCockpitLanguage) {
          this.currentCockpitLanguage = currentLang;
          this.applyLanguageChange(currentLang);
        }
      }, 2000); // 2 saniyede bir kontrol et
      
      // Media query değişikliklerini dinle (sistem tema değişiklikleri için)
      if (window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addListener(this.handleMediaQueryChange);
        // Modern tarayıcılar için
        if (mediaQuery.addEventListener) {
          mediaQuery.addEventListener('change', this.handleMediaQueryChange);
        }
      }
    },

    // Media query değişikliklerini dinle
    handleMediaQueryChange() {
      setTimeout(() => {
        const currentTheme = this.getCockpitTheme();
        if (currentTheme && currentTheme !== this.currentCockpitTheme) {
          this.currentCockpitTheme = currentTheme;
          this.applyThemeChange(currentTheme);
        }
      }, 100); // Kısa bir gecikme ile tema kontrolü yap
    },

    // Temizlik işlemleri
    stopWatching() {
      if (this.themeCheckInterval) {
        clearInterval(this.themeCheckInterval);
        this.themeCheckInterval = null;
      }
      
      // Media query listener'ını kaldır
      if (window.matchMedia) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        if (mediaQuery.removeEventListener) {
          mediaQuery.removeEventListener('change', this.handleMediaQueryChange);
        }
      }
    },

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
  created() {
    // Mount öncesinde dili ayarla ki template doğru dilde render olsun
    this.initializeLanguageEarly();
  },
  mounted() {
    // Cockpit tema izlemeyi başlat
    this.startWatching();
  },
  beforeUnmount() {
    // Tema izlemeyi durdur
    this.stopWatching();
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