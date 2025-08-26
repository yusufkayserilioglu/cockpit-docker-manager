<template>
  <div class="search-bar-wrapper">
    <div class="pf-v5-c-input-group">
      <div class="pf-v5-c-input-group__item pf-m-fill">
        <input
          class="pf-v5-c-form-control"
          type="text"
          :placeholder="$t('searchPlaceholder')"
          :value="modelValue"
          @input="$emit('update:modelValue', $event.target.value)"
          @keydown.escape="clearSearch"
        />
      </div>
      <div class="pf-v5-c-input-group__item">
        <button
          class="pf-v5-c-button pf-m-control"
          type="button"
          :aria-label="$t('search')"
        >
          <i class="fas fa-search" aria-hidden="true"></i>
        </button>
      </div>
      <div v-if="modelValue" class="pf-v5-c-input-group__item">
        <button
          class="pf-v5-c-button pf-m-control"
          type="button"
          :aria-label="$t('clearSearch')"
          @click="clearSearch"
        >
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>
    </div>
    
    <!-- Arama sonuçları sayacı -->
    <div v-if="resultsCount !== null" class="search-results-info">
      <span class="pf-v5-c-content pf-v5-u-font-size-sm pf-v5-u-color-200">
        {{ formatResultsText() }}
      </span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SearchBar',
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    resultsCount: {
      type: Object,
      default: null
      // Expected format: { containers: 5, images: 3 }
    }
  },
  emits: ['update:modelValue'],
  methods: {
    clearSearch() {
      this.$emit('update:modelValue', '')
    },

    formatResultsText() {
      if (!this.resultsCount || !this.modelValue.trim()) {
        return ''
      }

      const { containers = 0, images = 0 } = this.resultsCount
      const total = containers + images

      if (total === 0) {
        return this.$t('noResultsFound')
      }

      const parts = []
      if (containers > 0) {
        parts.push(`${containers} ${this.$t('containers').toLowerCase()}`)
      }
      if (images > 0) {
        parts.push(`${images} ${this.$t('images').toLowerCase()}`)
      }

      return `${total} ${this.$t('resultsFound')}: ${parts.join(', ')}`
    }
  }
}
</script>

<style>
/* Dark Theme SearchBar CSS */
.pf-theme-dark .pf-v5-c-form-control {
  background-color: var(--app-surface-color, #2d2d2d);
  border-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-form-control:focus {
  border-color: #0ea5e9;
  box-shadow: 0 0 0 1px #0ea5e9;
}

.pf-theme-dark .pf-v5-c-form-control::placeholder {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .pf-v5-c-button.pf-m-control {
  background-color: var(--app-surface-color, #2d2d2d);
  border-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-button.pf-m-control:hover {
  background-color: rgba(255, 255, 255, 0.1);
  border-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .pf-v5-c-button.pf-m-control:focus {
  border-color: #0ea5e9;
  box-shadow: 0 0 0 1px #0ea5e9;
}

.pf-theme-dark .search-results-info {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .pf-v5-u-color-200 {
  color: var(--app-text-secondary, #b0b0b0) !important;
}
</style>

<style scoped>


.pf-v5-c-input-group {
  width: 600px;
}

.pf-v5-c-form-control {
  height: 2.5rem;
  font-size: 0.875rem;
  border-radius: 4px 0 0 4px;
}

.pf-v5-c-button.pf-m-control {
  height: 2.5rem;
  min-width: 2.5rem;
  border-radius: 0;
}

.pf-v5-c-input-group__item:last-child .pf-v5-c-button {
  border-radius: 0 4px 4px 0;
}

.search-results-info {
  margin-top: 0.5rem;
  padding-left: 0.5rem;
}

.pf-v5-c-form-control:focus {
  outline: none;
  border-color: #0066cc;
  box-shadow: 0 0 0 1px #0066cc;
  z-index: 2;
}

.pf-v5-c-button.pf-m-control:focus {
  outline: none;
  border-color: #0066cc;
  box-shadow: 0 0 0 1px #0066cc;
  z-index: 2;
}

/* Button hover effects */
.pf-v5-c-button.pf-m-control:hover {
  background-color: #f0f0f0;
  border-color: #d6d8db;
}

.pf-v5-c-button.pf-m-control:active {
  background-color: #e9ecef;
  border-color: #adb5bd;
}

/* Icon styling */
.fa-search {
  color: #6c757d;
}

.fa-times {
  color: #dc3545;
}

.pf-theme-dark .fa-search {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .fa-times {
  color: #f87171;
}

/* Responsive design */
@media (max-width: 768px) {
  .pf-v5-c-input-group {
    max-width: 100%;
  }
  
  .search-bar-wrapper {
    margin-bottom: 1rem;
  }
}

/* Animation for results counter */
.search-results-info {
  transition: opacity 0.3s ease;
}

.search-results-info:empty {
  opacity: 0;
}

/* Input group styling improvements */
.pf-v5-c-input-group {
  display: flex;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.pf-theme-dark .pf-v5-c-input-group {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

.pf-v5-c-input-group__item {
  display: flex;
}

.pf-v5-c-input-group__item.pf-m-fill {
  flex: 1;
}

.pf-v5-c-input-group__item + .pf-v5-c-input-group__item {
  margin-left: -1px;
}

/* Focus state improvements */
.pf-v5-c-form-control:focus + .pf-v5-c-input-group__item .pf-v5-c-button,
.pf-v5-c-input-group__item .pf-v5-c-button:focus {
  position: relative;
  z-index: 3;
}
</style>