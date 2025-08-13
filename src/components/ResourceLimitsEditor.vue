<template>
  <div class="resource-limits-editor">
    <div class="resource-header">
      <h4>{{ $t('resourceUsage') }}</h4>
    </div>
    
    <div class="pf-v5-l-grid pf-m-gutter">
      <!-- Current Usage - Always Visible -->
      <div class="pf-v5-l-grid__item pf-m-6-col">
        <div class="usage-section">
          <h5>{{ $t('currentUsage') }}</h5>
          <div class="usage-stats">
            <div class="stat-item">
              <div class="stat-label">{{ $t('memoryUsage') }}</div>
              <div class="stat-value">
                <div v-if="statsLoading && !containerStats" class="pf-v5-c-spinner pf-m-sm">
                  <span class="pf-v5-c-spinner__clipper"></span>
                </div>
                <span v-else-if="containerStats">
                  <strong>{{ containerStats.memoryUsage }}</strong> / {{ containerStats.memoryLimit }}
                </span>
                <span v-else class="no-data">N/A</span>
              </div>
              <div v-if="containerStats && containerStats.memoryPercentage" class="usage-bar">
                <div class="usage-progress" :style="{ width: containerStats.memoryPercentage + '%' }"></div>
                <span class="usage-text">{{ containerStats.memoryPercentage }}%</span>
              </div>
            </div>
            
            <div class="stat-item">
              <div class="stat-label">{{ $t('cpuUsage') }}</div>
              <div class="stat-value">
                <div v-if="statsLoading && !containerStats" class="pf-v5-c-spinner pf-m-sm">
                  <span class="pf-v5-c-spinner__clipper"></span>
                </div>
                <span v-else-if="containerStats">
                  <strong>{{ containerStats.cpuPercentage }}%</strong>
                </span>
                <span v-else class="no-data">N/A</span>
              </div>
              <div v-if="containerStats && containerStats.cpuPercentage" class="usage-bar">
                <div class="usage-progress cpu" :style="{ width: Math.min(containerStats.cpuPercentage, 100) + '%' }"></div>
                <span class="usage-text">{{ containerStats.cpuPercentage }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Resource Limits - Only visible when NOT editing -->
      <div v-if="!editing" class="pf-v5-l-grid__item pf-m-6-col">
        <div class="limits-section">
          <h5>{{ $t('resourceLimits') }}</h5>
          <div class="limit-display-item">
            <div class="limit-label">{{ $t('memoryLimit') }}</div>
            <div class="limit-value">{{ formatMemoryDisplay(containerDetails.memoryLimit) }}</div>
          </div>
          <div class="limit-display-item">
            <div class="limit-label">{{ $t('cpuShares') }}</div>
            <div class="limit-value">{{ containerDetails.cpuShares || $t('unlimited') }}</div>
          </div>
          <div class="resource-actions">
            <button 
              class="pf-v5-c-button pf-m-secondary pf-m-small"
              type="button"
              @click.prevent="startEditing"
            >
              <i class="fas fa-cog pf-v5-u-mr-xs"></i>
              {{ $t('changeResourceLimits') }}
            </button>
          </div>
        </div>
      </div>
      
      <!-- Resource Editor - Only visible when editing -->
      <div v-if="editing" class="pf-v5-l-grid__item pf-m-6-col">
        <div class="limits-section">
          <h5>{{ $t('adjustResourceLimits') }}</h5>
          
          <!-- Memory Limit Slider -->
          <div class="limit-control">
            <div class="limit-header">
              <label class="limit-label">{{ $t('memoryLimit') }}</label>
              <span class="limit-value">{{ formatMemoryDisplay(currentMemoryBytes) }}</span>
            </div>
            
            <div class="limit-slider">
              <input
                type="range"
                class="memory-slider slider-input"
                :min="memoryMin"
                :max="memoryMax"
                :step="memoryStep"
                v-model="currentMemoryBytes"
                @input="checkForChanges"
              />
              <div class="limit-range">
                <span>128 MB</span>
                <span>16 GB</span>
              </div>
            </div>
          </div>
          
          <!-- CPU Shares Slider -->
          <div class="limit-control">
            <div class="limit-header">
              <label class="limit-label">{{ $t('cpuShares') }}</label>
              <span class="limit-value">{{ currentCpuShares || $t('unlimited') }}</span>
            </div>
            
            <div class="limit-slider">
              <input
                type="range"
                class="cpu-slider slider-input"
                :min="0"
                :max="1024"
                :step="64"
                v-model="currentCpuShares"
                @input="checkForChanges"
              />
              <div class="limit-range">
                <span>0 ({{ $t('unlimited') }})</span>
                <span>1024 (Max)</span>
              </div>
            </div>
          </div>
          
          <!-- Change Summary -->
          <div v-if="hasChanges" class="change-summary">
            <div class="pf-v5-c-alert pf-m-info pf-m-inline">
              <div class="pf-v5-c-alert__icon">
                <i class="fas fa-info-circle"></i>
              </div>
              <p class="pf-v5-c-alert__title">{{ $t('changes') }}</p>
              <ul class="change-list">
                <li v-if="memoryChanged">
                  {{ $t('memoryLimit') }}: {{ formatMemoryDisplay(originalMemoryBytes) }} → {{ formatMemoryDisplay(currentMemoryBytes) }}
                </li>
                <li v-if="cpuChanged">
                  {{ $t('cpuShares') }}: {{ originalCpuShares || $t('unlimited') }} → {{ currentCpuShares || $t('unlimited') }}
                </li>
              </ul>
            </div>
          </div>
          
          <!-- Action Buttons -->
          <div class="edit-buttons">
            <button 
              class="pf-v5-c-button pf-m-primary pf-m-small pf-v5-u-mr-xs"
              type="button"
              @click.prevent="saveChanges"
              :disabled="!hasChanges || saving"
            >
              <i class="fas fa-save pf-v5-u-mr-xs" :class="{ 'fa-spin': saving }"></i>
              {{ $t('save') }}
            </button>
            <button 
              class="pf-v5-c-button pf-m-link pf-m-small"
              type="button"
              @click.prevent="cancelEditing"
            >
              {{ $t('cancel') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ResourceLimitsEditor',
  props: {
    containerDetails: {
      type: Object,
      required: true
    },
    containerStats: {
      type: Object,
      default: null
    },
    statsLoading: {
      type: Boolean,
      default: false
    },
    cockpitService: {
      type: Object,
      required: true
    }
  },
  emits: ['updated', 'error', 'success'],
  data() {
    return {
      editing: false,
      saving: false,
      hasChanges: false,
      
      // Memory settings (in bytes)
      memoryMin: 128 * 1024 * 1024, // 128 MB
      memoryMax: 16 * 1024 * 1024 * 1024, // 16 GB
      memoryStep: 64 * 1024 * 1024, // 64 MB steps
      
      // Current values
      currentMemoryBytes: 0,
      currentCpuShares: 0,
      
      // Original values (for comparison)
      originalMemoryBytes: 0,
      originalCpuShares: 0
    }
  },
  computed: {
    memoryChanged() {
      return this.currentMemoryBytes !== this.originalMemoryBytes
    },
    
    cpuChanged() {
      return this.currentCpuShares !== this.originalCpuShares
    }
  },
  watch: {
    containerDetails: {
      handler(newDetails) {
        if (newDetails) {
          this.initializeValues()
        }
      },
      immediate: true
    }
  },
  methods: {
    initializeValues() {
      this.originalMemoryBytes = this.containerDetails.memoryLimit || 0
      this.originalCpuShares = this.containerDetails.cpuShares || 0
      
      this.currentMemoryBytes = this.originalMemoryBytes || this.memoryMin
      this.currentCpuShares = this.originalCpuShares || 0
      
      this.hasChanges = false
    },
    
    startEditing() {
      this.editing = true
      this.initializeValues()
    },
    
    cancelEditing() {
      this.editing = false
      this.hasChanges = false
      // Reset to original values
      this.initializeValues()
    },
    
    checkForChanges() {
      this.hasChanges = this.memoryChanged || this.cpuChanged
    },
    
    async saveChanges() {
      this.saving = true
      
      try {
        const memoryValue = this.memoryChanged ? this.bytesToDockerFormat(this.currentMemoryBytes) : null
        const cpuValue = this.cpuChanged ? this.currentCpuShares : null
        
        await this.cockpitService.updateResourceLimits(
          this.containerDetails.id,
          memoryValue,
          cpuValue
        )
        
        // Update original values
        this.originalMemoryBytes = this.currentMemoryBytes
        this.originalCpuShares = this.currentCpuShares
        
        // Exit editing mode
        this.editing = false
        this.hasChanges = false
        
        this.$emit('success', this.$t('resourceLimitsUpdated'))
        this.$emit('updated')
        
      } catch (error) {
        this.$emit('error', `${this.$t('resourceLimitsUpdateError')}: ${error.message}`)
      } finally {
        this.saving = false
      }
    },
    
    formatMemoryDisplay(bytes) {
      if (!bytes || bytes === 0) return this.$t('unlimited')
      
      const gb = bytes / (1024 * 1024 * 1024)
      const mb = bytes / (1024 * 1024)
      
      if (gb >= 1) {
        return `${gb.toFixed(1)} GB`
      } else {
        return `${Math.round(mb)} MB`
      }
    },
    
    bytesToDockerFormat(bytes) {
      if (!bytes || bytes === 0) return '0'
      
      const gb = bytes / (1024 * 1024 * 1024)
      const mb = bytes / (1024 * 1024)
      
      if (gb >= 1) {
        return `${gb.toFixed(0)}g`
      } else {
        return `${Math.round(mb)}m`
      }
    }
  }
}
</script>

<style>/* ResourceLimitsEditor.vue için Dark Theme CSS */

/* Dark Theme Headers ve Labels */
.pf-theme-dark .resource-header h4 {
  color: var(--app-text-color, #f0f0f0) !important;
  border-bottom-color: #0ea5e9;
}

.pf-theme-dark .usage-section h5,
.pf-theme-dark .limits-section h5 {
  color: var(--app-text-color, #f0f0f0) !important;
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .stat-label,
.pf-theme-dark .limit-label {
  color: var(--app-text-color, #f0f0f0) !important;
}

.pf-theme-dark .stat-value,
.pf-theme-dark .limit-value {
  color: var(--app-text-color, #f0f0f0) !important;
}

.pf-theme-dark .stat-value strong {
  color: #60a5fa !important;
}

.pf-theme-dark .no-data {
  color: var(--app-text-secondary, #b0b0b0);
}

/* Dark Theme Progress Bars */
.pf-theme-dark .usage-bar {
  background: rgba(255, 255, 255, 0.1);
}

.pf-theme-dark .usage-progress {
  background: linear-gradient(90deg, #10b981, #f59e0b 70%, #ef4444);
}

.pf-theme-dark .usage-progress.cpu {
  background: linear-gradient(90deg, #06b6d4, #10b981 50%, #f59e0b 80%, #ef4444);
}

.pf-theme-dark .usage-text {
  color: rgb(54, 21, 21) !important;
}

/* Dark Theme Limit Display Items */
.pf-theme-dark .limit-display-item {
  background-color: rgba(255, 255, 255, 0.08) !important;
  border: 1px solid var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .limit-display-item .limit-label {
  color: var(--app-text-color, #f0f0f0) !important;
}

.pf-theme-dark .limit-display-item .limit-value {
  color: #60a5fa !important;
}

/* Dark Theme Sliders */
.pf-theme-dark .slider-input {
  background: rgba(255, 255, 255, 0.1);
}

.pf-theme-dark .memory-slider::-webkit-slider-thumb {
  background: #0ea5e9;
  border-color: var(--app-surface-color, #2d2d2d);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
}

.pf-theme-dark .memory-slider::-webkit-slider-thumb:hover {
  background: #0284c7;
}

.pf-theme-dark .cpu-slider::-webkit-slider-thumb {
  background: #06b6d4;
  border-color: var(--app-surface-color, #2d2d2d);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
}

.pf-theme-dark .cpu-slider::-webkit-slider-thumb:hover {
  background: #0891b2;
}

.pf-theme-dark .memory-slider::-moz-range-thumb {
  background: #0ea5e9;
  border-color: var(--app-surface-color, #2d2d2d);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
}

.pf-theme-dark .cpu-slider::-moz-range-thumb {
  background: #06b6d4;
  border-color: var(--app-surface-color, #2d2d2d);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
}

.pf-theme-dark .limit-range {
  color: var(--app-text-secondary, #b0b0b0);
}

/* Dark Theme Edit Mode Header Labels */
.pf-theme-dark .limit-header .limit-label {
  color: var(--app-text-color, #f0f0f0) !important;
}

.pf-theme-dark .limit-header .limit-value {
  color: #1d5fb1 !important;
}

/* Dark Theme Buttons */
.pf-theme-dark .pf-v5-c-button.pf-m-secondary {
  background-color: #64748b;
  border-color: #64748b;
  color: white;
}

.pf-theme-dark .pf-v5-c-button.pf-m-secondary:hover {
  background-color: #475569;
  border-color: #475569;
}

.pf-theme-dark .pf-v5-c-button.pf-m-primary {
  background-color: #0ea5e9;
  border-color: #0ea5e9;
}

.pf-theme-dark .pf-v5-c-button.pf-m-primary:hover {
  background-color: #0284c7;
  border-color: #0284c7;
}

.pf-theme-dark .pf-v5-c-button.pf-m-primary:disabled {
  background-color: rgba(14, 165, 233, 0.5);
  border-color: rgba(14, 165, 233, 0.5);
}

.pf-theme-dark .pf-v5-c-button.pf-m-link {
  color: #60a5fa;
}

.pf-theme-dark .pf-v5-c-button.pf-m-link:hover {
  color: #003470;
  background-color: rgba(96, 165, 250, 0.1);
}

/* Dark Theme Alert */
.pf-theme-dark .pf-v5-c-alert.pf-m-info {
  background-color: rgba(59, 130, 246, 0.1);
  border-color: #0b2b5e;
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-alert.pf-m-info .pf-v5-c-alert__icon {
  color: #052f63;
}

.pf-theme-dark .pf-v5-c-alert.pf-m-info .pf-v5-c-alert__title {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .change-list li {
  color: var(--app-text-color, #f0f0f0) !important;
}

.pf-theme-dark .pf-v5-c-spinner {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-spinner__clipper {
  border-color: var(--app-text-secondary, #b0b0b0);
}
</style>

<style scoped>
.resource-limits-editor {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #dee2e6;
}

.resource-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  border-bottom: 2px solid #0066cc;

}

.resource-header h4 {
  color: #151515;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
  padding-bottom: 0.25rem;
}

.resource-actions {
  display: flex;
  align-items: center;
  margin-top: 1%;
}

.edit-buttons {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.usage-section h5,
.limits-section h5 {
  color: #495057;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #dee2e6;
}

/* Usage Stats */
.stat-item {
  margin-bottom: 1.5rem;
}

.stat-label {
  font-weight: 600;
  color: #495057;
  margin-bottom: 0.5rem;
}

.stat-value {
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
}

.usage-bar {
  position: relative;
  height: 20px;
  background: #e9ecef;
  border-radius: 10px;
  overflow: hidden;
}

.usage-progress {
  height: 100%;
  background: linear-gradient(90deg, #28a745, #ffc107 70%, #dc3545);
  border-radius: 10px;
  transition: width 0.3s ease;
}

.usage-progress.cpu {
  background: linear-gradient(90deg, #17a2b8, #28a745 50%, #ffc107 80%, #dc3545);
}

.usage-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: rgb(16, 12, 32);
  font-weight: 600;
  font-size: 0.875rem;
  text-shadow: 1px 1px 1px rgba(0,0,0,0.3);
}

.no-data {
  color: #6c757d;
  font-style: italic;
}

/* Limit Controls */
.limit-control {
  margin-bottom: 2rem;
}

.limit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.limit-label {
  font-weight: 600;
  color: #495057;
}

.limit-value {
  font-weight: 600;
  color: #0066cc;
  font-size: 1.1rem;
}

/* Display Mode - Static Resource Limits */
.current-limits {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.limit-display-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  margin-top: 1%;
}

.limit-display-item .limit-label {
  font-weight: 600;
  color: #495057;
  margin: 0;
}

.limit-display-item .limit-value {
  font-weight: 600;
  color: #0066cc;
  font-size: 1.1rem;
  margin: 0;
}

/* Edit Mode - Sliders */
.limit-slider {
  margin-bottom: 0.5rem;
}

.slider-input {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: #dee2e6;
  outline: none;
  margin-bottom: 0.5rem;
  cursor: pointer;
}

.memory-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #0066cc;
  border: 3px solid white;
  box-shadow: 0 2px 6px rgba(0,0,0,0.25);
  cursor: pointer;
  transition: all 0.2s ease;
}

.memory-slider::-webkit-slider-thumb:hover {
  background: #0052a3;
  transform: scale(1.1);
}

.cpu-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #17a2b8;
  border: 3px solid white;
  box-shadow: 0 2px 6px rgba(0,0,0,0.25);
  cursor: pointer;
  transition: all 0.2s ease;
}

.cpu-slider::-webkit-slider-thumb:hover {
  background: #138496;
  transform: scale(1.1);
}

/* Firefox */
.memory-slider::-moz-range-thumb,
.cpu-slider::-moz-range-thumb {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #0066cc;
  border: 3px solid white;
  box-shadow: 0 2px 6px rgba(0,0,0,0.25);
  cursor: pointer;
}

.cpu-slider::-moz-range-thumb {
  background: #17a2b8;
}

.limit-range {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  color: #6c757d;
}

/* Change Summary */
.change-summary {
  margin-top: 1rem;
}

.change-list {
  margin: 0;
  padding-left: 1rem;
}

.change-list li {
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
}

.fa-spin {
  animation: fa-spin 1s infinite linear;
}

@keyframes fa-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Button improvements */
.pf-v5-c-button.pf-m-small {
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.pf-v5-c-button.pf-m-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 102, 204, 0.3);
}

.pf-v5-c-button.pf-m-secondary:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(108, 117, 125, 0.3);
}

.pf-v5-c-button:disabled {
  transform: none !important;
  box-shadow: none !important;
  opacity: 0.6;
  cursor: not-allowed;
}

/* Icon improvements */
.fa-cog {
  color: #6c757d;
}

.fa-save {
  color: white;
}

/* Alert improvements */
.pf-v5-c-alert.pf-m-info {
  background-color: #5c696b;
  margin-bottom: 1%;
}

.pf-v5-c-alert.pf-m-info .pf-v5-c-alert__icon {
  color: #17a2b8;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .resource-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .edit-buttons {
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .limit-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
  
  .current-limits {
    gap: 0.5rem;
  }
  
  .limit-display-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
  
  .usage-bar {
    height: 16px;
  }
  
  .usage-text {
    font-size: 0.75rem;
  }
  
  .stat-value {
    font-size: 1rem;
  }
  
  .slider-input {
    height: 6px;
  }
  
  .memory-slider::-webkit-slider-thumb,
  .cpu-slider::-webkit-slider-thumb {
    width: 20px;
    height: 20px;
  }
}

/* Enhanced visual feedback */
.limit-control:hover .slider-input {
  box-shadow: 0 0 0 2px rgba(0, 102, 204, 0.2);
}

.stat-item:hover .usage-bar {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.limit-display-item:hover {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
  transition: all 0.2s ease;
}

/* Accessibility improvements */
.slider-input:focus {
  outline: 2px solid #0066cc;
  outline-offset: 2px;
}

.pf-v5-c-button:focus {
  outline: 2px solid #0066cc;
  outline-offset: 2px;
}
</style>