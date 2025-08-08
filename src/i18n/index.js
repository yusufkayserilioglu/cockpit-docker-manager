// Simple i18n plugin for Cockpit (CSP compatible)
import { translations } from './translations.js'

class SimpleI18n {
  constructor() {
    this.messages = translations
    this.watchers = []
    // Set initial locale safely
    try {
      this.locale = this.getCockpitLanguage()
    } catch (error) {
      // Silently fallback to English
      this.locale = 'en'
    }
  }

  getCockpitLanguage() {
    try {
      const cockpitLang = localStorage.getItem('cockpit.lang')
      
      if (cockpitLang) {
        // Normalize language code (en-us -> en, tr-TR -> tr, etc.)
        const langCode = cockpitLang.toLowerCase().split('-')[0]
        
        // Check if we have translations for this language
        if (this.messages && this.messages[langCode]) {
          return langCode
        }
        
        // Default mappings for common language codes
        if (langCode === 'tr') {
          return 'tr'
        }
        
        if (langCode === 'en') {
          return 'en'
        }
      }
      // Default to English
      return 'en'
    } catch (error) {
      // Silently fallback to English
      return 'en'
    }
  }

  t(key) {
    // Return key if invalid
    if (!key) return ''
    
    // Safely access translations with fallback
    try {
      const currentMessages = this.messages[this.locale] || this.messages['en'] || {}
      return currentMessages[key] || this.messages['en']?.[key] || key
    } catch (error) {
      // If any error occurs, just return the key
      return key
    }
  }

  setLocale(locale) {
    // Only set locale if we have translations for it
    if (locale && this.messages && this.messages[locale]) {
      this.locale = locale
      this.notifyWatchers()
    }
  }

  watchLocale(callback) {
    this.watchers.push(callback)
  }

  notifyWatchers() {
    this.watchers.forEach(callback => callback(this.locale))
  }

  startWatching() {
    // Watch localStorage changes
    window.addEventListener('storage', (e) => {
      if (e.key === 'cockpit.lang' && e.newValue) {
        const newLang = this.getCockpitLanguage()
        if (newLang !== this.locale) {
          this.setLocale(newLang)
        }
      }
    })

    // Also check periodically
    setInterval(() => {
      const currentLang = this.getCockpitLanguage()
      if (currentLang !== this.locale) {
        this.setLocale(currentLang)
      }
    }, 2000)
  }
}

// Create and export instance
const i18n = new SimpleI18n()
i18n.startWatching()

// Vue plugin
export default {
  install(app) {
    // Make $t available in templates with safe access
    app.config.globalProperties.$t = (key) => {
      try {
        return i18n.t(key)
      } catch (error) {
        // Silently return the key as fallback
        return key
      }
    }
    
    // Make i18n instance available
    app.config.globalProperties.$i18n = i18n
    
    // Provide reactive locale
    app.provide('i18n', i18n)
    
    // Force re-render when locale changes
    i18n.watchLocale(() => {
      // Force all components to re-render
      if (app._instance) {
        app._instance.update()
      }
    })
  }
}

export { i18n }