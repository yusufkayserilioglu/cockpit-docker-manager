// Simple i18n plugin for Cockpit Vue apps
import { translations } from './translations.js'

class SimpleI18n {
  constructor() {
    this.messages = translations
    this.watchers = []
    this.isInitialized = false
    this.isLocked = false
    
    // Safe initial locale
    this.locale = 'en'
  }

  // Translation method
  t(key) {
    if (!key) return ''
    
    try {
      const currentMessages = this.messages[this.locale] || this.messages['en'] || {}
      return currentMessages[key] || this.messages['en']?.[key] || key
    } catch (error) {
      return key
    }
  }

  // Set locale with lock check
  setLocale(locale, force = false) {
    if (this.isLocked && !force) {
      return false
    }

    if (locale && this.messages && this.messages[locale]) {
      this.locale = locale
      
      // Save to storage
      try {
        localStorage.setItem('app-language', locale)
        window.COCKPIT_LANGUAGE = locale
      } catch (e) {
        // Storage error - ignore
      }
      
      this.notifyWatchers()
      return true
    }
    return false
  }

  // Initialize from App.vue (called once)
  initializeFromApp(locale) {
    if (!this.isInitialized) {
      this.setLocale(locale, true)
      this.isInitialized = true
      this.lockLanguageChanges()
    }
  }

  // Lock language changes
  lockLanguageChanges() {
    this.isLocked = true
  }

  // Unlock language changes
  unlockLanguageChanges() {
    this.isLocked = false
  }

  // Watch locale changes
  watchLocale(callback) {
    this.watchers.push(callback)
  }

  // Notify watchers
  notifyWatchers() {
    this.watchers.forEach(callback => {
      try {
        callback(this.locale)
      } catch (error) {
        // Watcher error - ignore
      }
    })
  }

  // Start watching (only storage events, no intervals)
  startWatching() {
    window.addEventListener('storage', (e) => {
      // Only listen to manual storage changes when not locked
      if (!this.isLocked && (e.key === 'app-language' || e.key === 'cockpit-lang') && e.newValue) {
        const newLang = e.newValue.split('-')[0].toLowerCase()
        if (newLang !== this.locale && this.messages[newLang]) {
          this.setLocale(newLang)
        }
      }
    })
  }
}

// Create and export instance
const i18n = new SimpleI18n()
i18n.startWatching()

// Vue plugin
export default {
  install(app) {
    // Global $t method
    app.config.globalProperties.$t = (key) => {
      try {
        return i18n.t(key)
      } catch (error) {
        return key
      }
    }
    
    // Global $i18n instance
    app.config.globalProperties.$i18n = i18n
    
    // Provide i18n
    app.provide('i18n', i18n)
    
    // Watch locale changes for re-renders (only when unlocked)
    i18n.watchLocale(() => {
      if (app._instance && !i18n.isLocked) {
        app._instance.update()
      }
    })
  }
}

export { i18n }