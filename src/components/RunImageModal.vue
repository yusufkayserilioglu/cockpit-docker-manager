<template>
  <div v-if="visible" class="modal-backdrop" :class="themeClass">
    <div class="modal-container">
      <!-- Close Button - Top Right -->
      <button 
        class="modal-close-btn" 
        type="button"
        @click="closeModal"
        :aria-label="$t('close')"
      >
        <i class="fas fa-times"></i>
      </button>

      <!-- Header -->
      <div class="modal-header">
        <h1 class="modal-title">
          <i class="fas fa-play"></i>
          {{ $t('runImageModal') }}
        </h1>
      </div>

      <!-- Content -->
      <div class="modal-body">
        <div class="modal-form">
          <!-- Image -->
          <div class="form-group">
            <label class="form-label">{{ $t('image') }}</label>
            <input 
              class="form-input" 
              type="text" 
              v-model="formData.imageName"
              readonly
            />
          </div>

          <!-- Container Name -->
          <div class="form-group">
            <label class="form-label">{{ $t('containerName') }}</label>
            <input 
              class="form-input" 
              type="text" 
              v-model="formData.containerName"
              :placeholder="$t('placeholderContainerName')"
            />
          </div>

          <!-- Command -->
          <div class="form-group">
            <label class="form-label">{{ $t('command') }}</label>
            <input 
              class="form-input" 
              type="text" 
              v-model="formData.command"
              :placeholder="$t('placeholderCommand')"
            />
          </div>

          <!-- Memory Limit -->
          <div class="form-group">
            <label class="form-label">{{ $t('memoryLimitOption') }}</label>
            <div class="option-wrapper">
              <div class="option-header">
                <input 
                  class="form-checkbox" 
                  type="checkbox" 
                  id="memory-enabled"
                  v-model="formData.memoryEnabled"
                />
                <label class="checkbox-label" for="memory-enabled">{{ $t('enableMemoryLimit') }}</label>
              </div>
              <div class="slider-group" v-if="formData.memoryEnabled">
                <input 
                  type="range" 
                  class="form-slider"
                  v-model="formData.memoryLimit"
                  min="64"
                  max="8192"
                  step="64"
                />
                <span class="slider-value">{{ formData.memoryLimit }} {{ $t('mib') }}</span>
              </div>
            </div>
          </div>

          <!-- CPU Shares -->
          <div class="form-group">
            <label class="form-label">{{ $t('cpuSharesOption') }}</label>
            <div class="option-wrapper">
              <div class="option-header">
                <input 
                  class="form-checkbox" 
                  type="checkbox" 
                  id="cpu-enabled"
                  v-model="formData.cpuEnabled"
                />
                <label class="checkbox-label" for="cpu-enabled">{{ $t('enableCpuShares') }}</label>
              </div>
              <div class="slider-group" v-if="formData.cpuEnabled">
                <input 
                  type="range" 
                  class="form-slider"
                  v-model="formData.cpuShares"
                  min="0"
                  max="1024"
                  step="64"
                />
                <span class="slider-value">{{ formData.cpuShares }} {{ $t('shares') }}</span>
              </div>
            </div>
          </div>

          <!-- With Terminal -->
          <div class="form-group">
            <label class="form-label">{{ $t('withTerminal') }}</label>
            <div class="checkbox-wrapper">
              <input 
                class="form-checkbox" 
                type="checkbox" 
                id="with-terminal"
                v-model="formData.withTerminal"
              />
              <label class="checkbox-label" for="with-terminal">{{ $t('attachTerminal') }}</label>
            </div>
          </div>

          <!-- Links -->
          <div class="form-group">
            <label class="form-label">{{ $t('links') }}</label>
            <div class="option-wrapper">
              <div class="option-header">
                <input 
                  class="form-checkbox" 
                  type="checkbox" 
                  id="links-enabled"
                  v-model="formData.linksEnabled"
                />
                <label class="checkbox-label" for="links-enabled">{{ $t('linkToAnotherContainer') }}</label>
              </div>
              <div v-if="formData.linksEnabled" class="dynamic-section">
                <div v-for="(link, index) in formData.links" :key="index" class="dynamic-row">
                  <div class="row-content">
                    <div class="input-group">
                      <label class="input-label">{{ $t('container') }}</label>
                      <select class="form-select" v-model="link.container">
                        <option value="">{{ $t('selectContainer') }}</option>
                        <option v-for="container in availableContainers" :key="container.id" :value="container.name">
                          {{ container.name }}
                        </option>
                      </select>
                    </div>
                    <div class="input-group">
                      <label class="input-label">{{ $t('alias') }}</label>
                      <input 
                        class="form-input small" 
                        type="text" 
                        v-model="link.alias"
                        :placeholder="$t('none')"
                      />
                    </div>
                  </div>
                  <div class="row-actions">
                    <button class="action-btn remove" type="button" @click="removeLink(index)">
                      <i class="fas fa-times"></i>
                    </button>
                    <button class="action-btn add" type="button" @click="addLink">
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Ports -->
          <div class="form-group">
            <label class="form-label">{{ $t('ports') }}</label>
            <div class="option-wrapper">
              <div class="option-header">
                <input 
                  class="form-checkbox" 
                  type="checkbox" 
                  id="ports-enabled"
                  v-model="formData.portsEnabled"
                />
                <label class="checkbox-label" for="ports-enabled">{{ $t('exposeContainerPorts') }}</label>
              </div>
              <div v-if="formData.portsEnabled" class="dynamic-section">
                <div v-for="(port, index) in formData.ports" :key="index" class="dynamic-row">
                  <div class="row-content">
                    <div class="input-group">
                      <label class="input-label">{{ $t('containerPort') }}</label>
                      <input 
                        class="form-input small" 
                        type="number" 
                        v-model="port.containerPort"
                        :placeholder="$t('placeholderPort')"
                      />
                    </div>
                    <div class="input-group">
                      <label class="input-label">{{ $t('protocol') }}</label>
                      <select class="form-select small" v-model="port.protocol">
                        <option value="tcp">{{ $t('tcp') }}</option>
                        <option value="udp">{{ $t('udp') }}</option>
                      </select>
                    </div>
                    <div class="input-group">
                      <label class="input-label">{{ $t('toHostPort') }}</label>
                      <input 
                        class="form-input small" 
                        type="number" 
                        v-model="port.hostPort"
                        :placeholder="$t('none')"
                      />
                    </div>
                  </div>
                  <div class="row-actions">
                    <button class="action-btn remove" type="button" @click="removePort(index)">
                      <i class="fas fa-times"></i>
                    </button>
                    <button class="action-btn add" type="button" @click="addPort">
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Volumes -->
          <div class="form-group">
            <label class="form-label">{{ $t('volumes') }}</label>
            <div class="option-wrapper">
              <div class="option-header">
                <input 
                  class="form-checkbox" 
                  type="checkbox" 
                  id="volumes-enabled"
                  v-model="formData.volumesEnabled"
                />
                <label class="checkbox-label" for="volumes-enabled">{{ $t('mountContainerVolumes') }}</label>
              </div>
              <div v-if="formData.volumesEnabled" class="dynamic-section">
                <div v-for="(volume, index) in formData.volumes" :key="index" class="dynamic-row">
                  <div class="row-content">
                    <div class="input-group">
                      <label class="input-label">{{ $t('containerPath') }}</label>
                      <input 
                        class="form-input medium" 
                        type="text" 
                        v-model="volume.containerPath"
                        :placeholder="$t('none')"
                      />
                    </div>
                    <div class="input-group">
                      <label class="input-label">{{ $t('toHostPath') }}</label>
                      <input 
                        class="form-input medium" 
                        type="text" 
                        v-model="volume.hostPath"
                        :placeholder="$t('none')"
                      />
                    </div>
                    <div class="input-group">
                      <label class="input-label">{{ $t('mode') }}</label>
                      <select class="form-select small" v-model="volume.mode">
                        <option value="">{{ $t('default') }}</option>
                        <option value="rw">{{ $t('readWrite') }}</option>
                        <option value="ro">{{ $t('readOnly') }}</option>
                      </select>
                    </div>
                  </div>
                  <div class="row-actions">
                    <button class="action-btn remove" type="button" @click="removeVolume(index)">
                      <i class="fas fa-times"></i>
                    </button>
                    <button class="action-btn add" type="button" @click="addVolume">
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Environment Variables -->
          <div class="form-group">
            <label class="form-label">{{ $t('environment') }}</label>
            <div class="option-wrapper">
              <div class="option-header">
                <input 
                  class="form-checkbox" 
                  type="checkbox" 
                  id="env-enabled"
                  v-model="formData.envEnabled"
                />
                <label class="checkbox-label" for="env-enabled">{{ $t('setContainerEnvironmentVariables') }}</label>
              </div>
              <div v-if="formData.envEnabled" class="dynamic-section">
                <div v-for="(env, index) in formData.envVars" :key="index" class="dynamic-row">
                  <div class="row-content">
                    <div class="input-group">
                      <label class="input-label">{{ $t('key') }}</label>
                      <input 
                        class="form-input medium" 
                        type="text" 
                        v-model="env.key"
                        :readonly="env.readonly"
                        :placeholder="$t('placeholderKey')"
                      />
                    </div>
                    <div class="input-group">
                      <label class="input-label">{{ $t('value') }}</label>
                      <input 
                        class="form-input medium" 
                        type="text" 
                        v-model="env.value"
                        :placeholder="$t('placeholderValue')"
                      />
                    </div>
                  </div>
                  <div class="row-actions">
                    <button 
                      class="action-btn remove" 
                      type="button" 
                      @click="removeEnvVar(index)"
                      :disabled="env.readonly"
                    >
                      <i class="fas fa-times"></i>
                    </button>
                    <button class="action-btn add" type="button" @click="addEnvVar">
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Restart Policy -->
          <div class="form-group">
            <label class="form-label">{{ $t('restartPolicy') }}</label>
            <select class="form-select" v-model="formData.restartPolicy">
              <option value="no">{{ $t('no') }}</option>
              <option value="always">{{ $t('always') }}</option>
              <option value="unless-stopped">{{ $t('unlessStopped') }}</option>
              <option value="on-failure">{{ $t('onFailure') }}</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <button 
          class="btn btn-secondary"
          type="button"
          @click="closeModal"
          :disabled="loading"
        >
          {{ $t('cancel') }}
        </button>
        <button 
          class="btn btn-primary"
          type="button"
          @click="runContainer"
          :disabled="loading"
        >
          <i v-if="loading" class="fas fa-spinner fa-spin"></i>
          {{ $t('run') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RunImageModal',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    image: {
      type: Object,
      default: () => ({})
    },
    cockpitService: {
      type: Object,
      required: true
    },
    availableContainers: {
      type: Array,
      default: () => []
    }
  },
  emits: ['close', 'success', 'error'],
  data() {
    return {
      loading: false,
      imageDetails: null,
      formData: {
        imageName: '',
        containerName: '',
        command: '',
        memoryEnabled: false,
        memoryLimit: 512,
        cpuEnabled: false,
        cpuShares: 512,
        withTerminal: false,
        linksEnabled: false,
        links: [{ container: '', alias: '' }],
        portsEnabled: false,
        ports: [{ containerPort: '', hostPort: '', protocol: 'tcp' }],
        volumesEnabled: false,
        volumes: [{ containerPath: '', hostPath: '', mode: '' }],
        envEnabled: false,
        envVars: [
          { key: 'PATH', value: '', readonly: true },
          { key: 'NODE_VERSION', value: '', readonly: true },
          { key: 'YARN_VERSION', value: '', readonly: true }
        ],
        restartPolicy: 'no'
      }
    }
  },
  computed: {
    themeClass() {
      if (typeof document !== 'undefined') {
        return document.body.classList.contains('pf-theme-dark') || 
               document.documentElement.classList.contains('pf-theme-dark') 
               ? 'pf-theme-dark' : ''
      }
      return ''
    }
  },
  watch: {
    visible(newVal) {
      if (newVal && this.image) {
        this.initializeForm()
      }
    }
  },
  methods: {
    async initializeForm() {
      this.formData.imageName = this.image.name
      this.formData.containerName = this.generateContainerName()
      
      try {
        this.imageDetails = await this.cockpitService.getImageDetails(this.image.id)
        this.populateEnvironmentVars()
      } catch (error) {
        // Silent error handling
      }
    },

    generateContainerName() {
      const name = this.image.name.split(':')[0].replace(/[^a-zA-Z0-9_-]/g, '')
      const timestamp = Date.now().toString().slice(-4)
      return `${name}-${timestamp}`
    },

    populateEnvironmentVars() {
      if (this.imageDetails?.env) {
        const envMap = new Map()
        this.imageDetails.env.forEach(envVar => {
          const [key, ...valueParts] = envVar.split('=')
          envMap.set(key, valueParts.join('='))
        })
        
        this.formData.envVars.forEach(envVar => {
          if (envMap.has(envVar.key)) {
            envVar.value = envMap.get(envVar.key)
          }
        })
      }
    },

    addLink() {
      this.formData.links.push({ container: '', alias: '' })
    },

    removeLink(index) {
      if (this.formData.links.length > 1) {
        this.formData.links.splice(index, 1)
      }
    },

    addPort() {
      this.formData.ports.push({ containerPort: '', hostPort: '', protocol: 'tcp' })
    },

    removePort(index) {
      if (this.formData.ports.length > 1) {
        this.formData.ports.splice(index, 1)
      }
    },

    addVolume() {
      this.formData.volumes.push({ containerPath: '', hostPath: '', mode: '' })
    },

    removeVolume(index) {
      if (this.formData.volumes.length > 1) {
        this.formData.volumes.splice(index, 1)
      }
    },

    addEnvVar() {
      this.formData.envVars.push({ key: '', value: '', readonly: false })
    },

    removeEnvVar(index) {
      const envVar = this.formData.envVars[index]
      if (!envVar.readonly && this.formData.envVars.length > 3) {
        this.formData.envVars.splice(index, 1)
      }
    },

    async runContainer() {
      try {
        this.loading = true
        
        const config = this.buildRunConfig()
        await this.cockpitService.runContainer(config)
        
        this.$emit('success', `${this.$t('containerRunSuccess')}: '${this.formData.containerName}'`)
        this.closeModal()
      } catch (error) {
        this.$emit('error', `${this.$t('containerRunError')}: ${error.message}`)
      } finally {
        this.loading = false
      }
    },

    buildRunConfig() {
      const config = {
        imageName: this.formData.imageName,
        containerName: this.formData.containerName,
        command: this.formData.command,
        withTerminal: this.formData.withTerminal,
        restartPolicy: this.formData.restartPolicy
      }

      if (this.formData.memoryEnabled) config.memoryLimit = `${this.formData.memoryLimit}m`
      if (this.formData.cpuEnabled) config.cpuShares = this.formData.cpuShares
      if (this.formData.linksEnabled) config.links = this.formData.links.filter(link => link.container)
      if (this.formData.portsEnabled) config.ports = this.formData.ports.filter(port => port.containerPort && port.hostPort)
      if (this.formData.volumesEnabled) config.volumes = this.formData.volumes.filter(volume => volume.containerPath && volume.hostPath)
      if (this.formData.envEnabled) config.envVars = this.formData.envVars.filter(env => env.key && env.value)

      return config
    },

    closeModal() {
      this.resetForm()
      this.$emit('close')
    },

    resetForm() {
      this.formData = {
        imageName: '',
        containerName: '',
        command: '',
        memoryEnabled: false,
        memoryLimit: 512,
        cpuEnabled: false,
        cpuShares: 512,
        withTerminal: false,
        linksEnabled: false,
        links: [{ container: '', alias: '' }],
        portsEnabled: false,
        ports: [{ containerPort: '', hostPort: '', protocol: 'tcp' }],
        volumesEnabled: false,
        volumes: [{ containerPath: '', hostPath: '', mode: '' }],
        envEnabled: false,
        envVars: [
          { key: 'PATH', value: '', readonly: true },
          { key: 'NODE_VERSION', value: '', readonly: true },
          { key: 'YARN_VERSION', value: '', readonly: true }
        ],
        restartPolicy: 'no'
      }
      this.loading = false
      this.imageDetails = null
    }
  }
}
</script>

<style>
/* Dark Theme Styles - Complete Dark Mode */
.pf-theme-dark .modal-backdrop {
  background-color: rgba(0, 0, 0, 0.85);
}

.pf-theme-dark .modal-container {
  background-color: var(--app-surface-color, #1f2937);
  color: var(--app-text-color, #ffffff);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.7);
  border: 1px solid var(--app-border-color, #374151);
}

.pf-theme-dark .modal-close-btn {
  color: var(--app-text-color, #ffffff);
  background-color: var(--app-surface-color, #374151);
  border: 1px solid var(--app-border-color, #4b5563);
}

.pf-theme-dark .modal-close-btn:hover {
  color: var(--app-text-color, #ffffff);
  background-color: #4b5563;
  border-color: #6b7280;
}

.pf-theme-dark .modal-header {
  background-color: var(--app-surface-color, #1f2937);
  border-bottom: 1px solid var(--app-border-color, #374151);
}

.pf-theme-dark .modal-title {
  color: var(--app-text-color, #ffffff);
}

.pf-theme-dark .modal-title i {
  color: var(--app-text-color, #ffffff);
}

.pf-theme-dark .modal-body {
  background-color: var(--app-surface-color, #1f2937);
}

.pf-theme-dark .modal-body::-webkit-scrollbar-track {
  background: #374151;
}

.pf-theme-dark .modal-body::-webkit-scrollbar-thumb {
  background: #4b5563;
}

.pf-theme-dark .modal-body::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}

.pf-theme-dark .modal-footer {
  background-color: var(--app-surface-color, #1f2937);
  border-top: 1px solid var(--app-border-color, #374151);
}

.pf-theme-dark .form-label {
  color: var(--app-text-color, #ffffff);
}

.pf-theme-dark .form-input,
.pf-theme-dark .form-select {
  background-color: #374151;
  border-color: var(--app-border-color, #4b5563);
  color: var(--app-text-color, #ffffff);
}

.pf-theme-dark .form-input:focus,
.pf-theme-dark .form-select:focus {
  border-color: #6b7280;
  box-shadow: 0 0 0 0.125rem rgba(107, 114, 128, 0.4);
  background-color: #4b5563;
}

.pf-theme-dark .form-input:read-only {
  background-color: #2d3748;
  color: var(--app-text-secondary, #d1d5db);
  border-color: #4a5568;
}

.pf-theme-dark .form-input::placeholder {
  color: var(--app-text-secondary, #9ca3af);
  opacity: 0.8;
}

.pf-theme-dark .form-select option {
  background-color: #374151;
  color: var(--app-text-color, #ffffff);
}

.pf-theme-dark .form-checkbox {
  accent-color: #9ca3af;
  filter: brightness(1.1);
}

.pf-theme-dark .checkbox-label,
.pf-theme-dark .input-label {
  color: var(--app-text-color, #ffffff);
}

.pf-theme-dark .option-wrapper {
  background-color: #2d3748;
  border: 1px solid var(--app-border-color, #4b5563);
}

.pf-theme-dark .option-header {
  background-color: #374151;
  border: 1px solid var(--app-border-color, #4b5563);
}

.pf-theme-dark .checkbox-wrapper {
  background-color: #2d3748;
  border: 1px solid var(--app-border-color, #4b5563);
}

.pf-theme-dark .form-slider {
  background: #4b5563;
}

.pf-theme-dark .form-slider::-webkit-slider-thumb {
  background: #9ca3af;
  border: 2px solid #1f2937;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}

.pf-theme-dark .form-slider::-moz-range-thumb {
  background: #9ca3af;
  border: 2px solid #1f2937;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}

.pf-theme-dark .slider-value {
  color: var(--app-text-color, #ffffff);
}

.pf-theme-dark .slider-group {
  background-color: #374151;
  border: 1px solid var(--app-border-color, #4b5563);
}

.pf-theme-dark .dynamic-section {
  border: 1px solid var(--app-border-color, #4b5563);
  background-color: #2d3748;
}

.pf-theme-dark .dynamic-row {
  border-bottom: 1px solid var(--app-border-color, #4b5563);
  background-color: #2d3748;
}

.pf-theme-dark .dynamic-row:nth-child(even) {
  background-color: #374151;
}

.pf-theme-dark .dynamic-row:hover {
  background-color: #374151;
}

.pf-theme-dark .action-btn {
  background-color: #4b5563;
  border: 1px solid var(--app-border-color, #6b7280);
  color: var(--app-text-color, #ffffff);
}

.pf-theme-dark .action-btn:hover:not(:disabled) {
  background-color: #6b7280;
  border-color: #9ca3af;
  color: var(--app-text-color, #ffffff);
}

.pf-theme-dark .action-btn.remove:hover:not(:disabled) {
  border-color: #9ca3af;
  color: var(--app-text-color, #ffffff);
  background-color: #6b7280;
}

.pf-theme-dark .action-btn.add:hover:not(:disabled) {
  border-color: #9ca3af;
  color: var(--app-text-color, #ffffff);
  background-color: #6b7280;
}

.pf-theme-dark .action-btn:disabled {
  opacity: 0.4;
}

.pf-theme-dark .btn.btn-primary {
  background-color: #4b5563;
  border-color: #4b5563;
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
}

.pf-theme-dark .btn.btn-primary:hover:not(:disabled) {
  background-color: #374151;
  border-color: #374151;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
}

.pf-theme-dark .btn.btn-primary:disabled {
  background-color: #6b7280;
  opacity: 0.6;
  box-shadow: none;
}

.pf-theme-dark .btn.btn-secondary {
  background-color: transparent;
  border: 1px solid var(--app-border-color, #4b5563);
  color: var(--app-text-color, #ffffff);
}

.pf-theme-dark .btn.btn-secondary:hover:not(:disabled) {
  background-color: #374151;
  border-color: #6b7280;
  color: var(--app-text-color, #ffffff);
}
</style>

<style scoped>
/* Modal Base */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-container {
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  border: 1px solid #e5e7eb;
  max-width: 800px;
  width: 100%;
  max-height: 95vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

/* Close Button - Top Right */
.modal-close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background-color: #f9fafb;
  border: 1px solid #d1d5db;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  z-index: 10;
}

.modal-close-btn:hover {
  background-color: #f3f4f6;
  border-color: #9ca3af;
  color: #374151;
}

.modal-close-btn i {
  font-size: 16px;
}

/* Header */
.modal-header {
  padding: 24px 32px 16px;
  border-bottom: 1px solid #e5e7eb;
  background-color: #f9fafb;
  border-radius: 8px 8px 0 0;
}

.modal-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
  display: flex;
  align-items: center;
  gap: 12px;
  padding-right: 60px; /* Space for close button */
}

.modal-title i {
  color: #6b7280;
}

/* Body */
.modal-body {
  flex: 1;
  padding: 24px 32px;
  overflow-y: auto;
  background-color: #ffffff;
}

.modal-body::-webkit-scrollbar {
  width: 8px;
}

.modal-body::-webkit-scrollbar-track {
  background: #f3f4f6;
  border-radius: 4px;
}

.modal-body::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 4px;
}

.modal-body::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}

/* Form */
.modal-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 4px;
}

.form-input {
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.9rem;
  background-color: #ffffff;
  color: #111827;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-input:focus {
  outline: none;
  border-color: #6b7280;
  box-shadow: 0 0 0 3px rgba(107, 114, 128, 0.1);
  background-color: #fafafa;
}

.form-input:read-only {
  background-color: #f9fafb;
  color: #6b7280;
  border-color: #e5e7eb;
}

.form-input.small {
  width: 120px;
  flex-shrink: 0;
}

.form-input.medium {
  width: 200px;
  flex-shrink: 0;
}

.form-select {
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.9rem;
  background-color: #ffffff;
  color: #111827;
  cursor: pointer;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-select:focus {
  outline: none;
  border-color: #6b7280;
  box-shadow: 0 0 0 3px rgba(107, 114, 128, 0.1);
  background-color: #fafafa;
}

.form-select.small {
  width: 120px;
  flex-shrink: 0;
}

.form-checkbox {
  width: 18px;
  height: 18px;
  accent-color: #6b7280;
  cursor: pointer;
}

/* Option Wrapper */
.option-wrapper {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.option-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background-color: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
}

.checkbox-wrapper {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.checkbox-label {
  font-size: 0.9rem;
  font-weight: 500;
  color: #374151;
  cursor: pointer;
}

.input-label {
  font-size: 0.8rem;
  font-weight: 500;
  color: #6b7280;
  margin-bottom: 4px;
}

/* Slider */
.slider-group {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
}

.form-slider {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: #e5e7eb;
  outline: none;
  cursor: pointer;
}

.form-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #6b7280;
  cursor: pointer;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.form-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #6b7280;
  cursor: pointer;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.slider-value {
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
  min-width: 100px;
  text-align: right;
}

/* Dynamic Section */
.dynamic-section {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  overflow: hidden;
  background-color: #ffffff;
}

.dynamic-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid #f3f4f6;
  background-color: #ffffff;
  transition: background-color 0.15s ease;
  gap: 20px;
}

.dynamic-row:last-child {
  border-bottom: none;
}

.dynamic-row:nth-child(even) {
  background-color: #f9fafb;
}

.dynamic-row:hover {
  background-color: #f3f4f6;
}

.row-content {
  display: flex;
  align-items: end;
  gap: 20px;
  flex: 1;
  flex-wrap: wrap;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 120px;
}

.row-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

/* Action Buttons */
.action-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background-color: #f3f4f6;
  border: 1px solid #d1d5db;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  flex-shrink: 0;
}

.action-btn:hover:not(:disabled) {
  background-color: #e5e7eb;
  border-color: #9ca3af;
  color: #374151;
}

.action-btn.remove:hover:not(:disabled) {
  border-color: #9ca3af;
  color: #6b7280;
  background-color: #f9fafb;
}

.action-btn.add:hover:not(:disabled) {
  border-color: #6b7280;
  color: #374151;
  background-color: #f3f4f6;
}

.action-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.action-btn i {
  font-size: 14px;
}

/* Footer */
.modal-footer {
  padding: 20px 32px 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  background-color: #f9fafb;
  border-radius: 0 0 8px 8px;
}

/* Buttons */
.btn {
  padding: 12px 24px;
  font-size: 0.9rem;
  font-weight: 600;
  border-radius: 6px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 100px;
  justify-content: center;
}

.btn.btn-primary {
  background-color: #4b5563;
  color: #ffffff;
  border-color: #4b5563;
  box-shadow: 0 2px 8px rgba(75, 85, 99, 0.2);
}

.btn.btn-primary:hover:not(:disabled) {
  background-color: #374151;
  border-color: #374151;
  box-shadow: 0 4px 12px rgba(75, 85, 99, 0.3);
}

.btn.btn-primary:disabled {
  background-color: #9ca3af;
  border-color: #9ca3af;
  opacity: 0.6;
  cursor: not-allowed;
  box-shadow: none;
}

.btn.btn-secondary {
  background-color: transparent;
  color: #6b7280;
  border: 1px solid #d1d5db;
}

.btn.btn-secondary:hover:not(:disabled) {
  background-color: #f9fafb;
  border-color: #9ca3af;
  color: #374151;
}

.btn.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 768px) {
  .modal-container {
    margin: 10px;
    max-height: calc(100vh - 20px);
  }
  
  .modal-header,
  .modal-body,
  .modal-footer {
    padding-left: 20px;
    padding-right: 20px;
  }
  
  .modal-close-btn {
    top: 12px;
    right: 12px;
    width: 36px;
    height: 36px;
  }
  
  .modal-title {
    font-size: 1.25rem;
    padding-right: 50px;
  }
  
  .row-content {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  
  .input-group {
    min-width: auto;
  }
  
  .form-input.small,
  .form-input.medium {
    width: 100%;
  }
  
  .form-select.small {
    width: 100%;
  }
  
  .modal-footer {
    flex-direction: column-reverse;
  }
  
  .btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .modal-backdrop {
    padding: 10px;
  }
  
  .modal-container {
    border-radius: 8px;
  }
  
  .modal-header {
    border-radius: 8px 8px 0 0;
  }
  
  .modal-footer {
    border-radius: 0 0 8px 8px;
  }
}
</style>