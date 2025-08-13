
<template>
  <div v-if="visible" class="pf-v5-c-backdrop">
    <div class="pf-v5-c-modal-box pf-m-lg">
      <div class="pf-v5-c-modal-box__header">
        <h1 class="pf-v5-c-modal-box__title">
          <i class="fas fa-play pf-v5-u-mr-sm"></i>
          {{ $t('runImageModal') }}
        </h1>
        <button 
          class="pf-v5-c-button pf-m-plain close-btn" 
          type="button"
          @click="closeModal"
          aria-label="Close"
        >
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>

      <div class="pf-v5-c-modal-box__body">
        <form class="pf-v5-c-form">
          <!-- Image -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('image') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <input 
                class="pf-v5-c-form-control" 
                type="text" 
                v-model="formData.imageName"
                readonly
              />
            </div>
          </div>

          <!-- Container Name -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('containerName') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <input 
                class="pf-v5-c-form-control" 
                type="text" 
                v-model="formData.containerName"
                placeholder="my-container"
              />
            </div>
          </div>

          <!-- Command -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('command') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <input 
                class="pf-v5-c-form-control" 
                type="text" 
                v-model="formData.command"
                placeholder="/bin/bash"
              />
            </div>
          </div>

          <!-- Memory Limit -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('memoryLimitOption') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <div class="memory-control">
                <input 
                  class="pf-v5-c-check__input" 
                  type="checkbox" 
                  id="memory-enabled"
                  v-model="formData.memoryEnabled"
                />
                <div class="slider-container" :class="{ disabled: !formData.memoryEnabled }">
                  <input 
                    type="range" 
                    class="pf-v5-c-slider__slider"
                    v-model="formData.memoryLimit"
                    min="64"
                    max="8192"
                    step="64"
                    :disabled="!formData.memoryEnabled"
                  />
                  <span class="slider-value">{{ formData.memoryLimit }} {{ $t('mib') }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- CPU Shares -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('cpuSharesOption') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <div class="cpu-control">
                <input 
                  class="pf-v5-c-check__input" 
                  type="checkbox" 
                  id="cpu-enabled"
                  v-model="formData.cpuEnabled"
                />
                <div class="slider-container" :class="{ disabled: !formData.cpuEnabled }">
                  <input 
                    type="range" 
                    class="pf-v5-c-slider__slider"
                    v-model="formData.cpuShares"
                    min="0"
                    max="1024"
                    step="64"
                    :disabled="!formData.cpuEnabled"
                  />
                  <span class="slider-value">{{ formData.cpuShares }} {{ $t('shares') }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- With Terminal -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('withTerminal') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <input 
                class="pf-v5-c-check__input" 
                type="checkbox" 
                id="with-terminal"
                v-model="formData.withTerminal"
              />
            </div>
          </div>

          <!-- Links -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('links') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <div class="option-container">
                <input 
                  class="pf-v5-c-check__input" 
                  type="checkbox" 
                  id="links-enabled"
                  v-model="formData.linksEnabled"
                />
                <label class="pf-v5-c-check__label" for="links-enabled">
                  {{ $t('linkToAnotherContainer') }}
                </label>
              </div>
              <div v-if="formData.linksEnabled" class="dynamic-rows">
                <div v-for="(link, index) in formData.links" :key="index" class="dynamic-row">
                  <div class="row-content">
                    <select 
                      class="pf-v5-c-form-control"
                      v-model="link.container"
                    >
                      <option value="">{{ $t('selectContainer') }}</option>
                      <option 
                        v-for="container in availableContainers" 
                        :key="container.id"
                        :value="container.name"
                      >
                        {{ container.name }}
                      </option>
                    </select>
                    <span class="field-label">{{ $t('alias') }}</span>
                    <input 
                      class="pf-v5-c-form-control alias-input" 
                      type="text" 
                      v-model="link.alias"
                      :placeholder="$t('none')"
                    />
                  </div>
                  <div class="row-actions">
                    <button 
                      class="pf-v5-c-button pf-m-plain action-btn"
                      type="button"
                      @click="removeLink(index)"
                    >
                      <i class="fas fa-times"></i>
                    </button>
                    <button 
                      class="pf-v5-c-button pf-m-plain action-btn"
                      type="button"
                      @click="addLink"
                    >
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Ports -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('ports') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <div class="option-container">
                <input 
                  class="pf-v5-c-check__input" 
                  type="checkbox" 
                  id="ports-enabled"
                  v-model="formData.portsEnabled"
                />
                <label class="pf-v5-c-check__label" for="ports-enabled">
                  {{ $t('exposeContainerPorts') }}
                </label>
              </div>
              <div v-if="formData.portsEnabled" class="dynamic-rows">
                <div v-for="(port, index) in formData.ports" :key="index" class="dynamic-row">
                  <div class="row-content">
                    <input 
                      class="pf-v5-c-form-control port-input" 
                      type="number" 
                      v-model="port.containerPort"
                      placeholder="5185"
                    />
                    <select 
                      class="pf-v5-c-form-control protocol-select" 
                      v-model="port.protocol"
                    >
                      <option value="tcp">{{ $t('tcp') }}</option>
                      <option value="udp">{{ $t('udp') }}</option>
                    </select>
                    <span class="field-label">{{ $t('toHostPort') }}</span>
                    <input 
                      class="pf-v5-c-form-control port-input" 
                      type="number" 
                      v-model="port.hostPort"
                      :placeholder="$t('none')"
                    />
                  </div>
                  <div class="row-actions">
                    <button 
                      class="pf-v5-c-button pf-m-plain action-btn"
                      type="button"
                      @click="removePort(index)"
                    >
                      <i class="fas fa-times"></i>
                    </button>
                    <button 
                      class="pf-v5-c-button pf-m-plain action-btn"
                      type="button"
                      @click="addPort"
                    >
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Volumes -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('volumes') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <div class="option-container">
                <input 
                  class="pf-v5-c-check__input" 
                  type="checkbox" 
                  id="volumes-enabled"
                  v-model="formData.volumesEnabled"
                />
                <label class="pf-v5-c-check__label" for="volumes-enabled">
                  {{ $t('mountContainerVolumes') }}
                </label>
              </div>
              <div v-if="formData.volumesEnabled" class="dynamic-rows">
                <div v-for="(volume, index) in formData.volumes" :key="index" class="dynamic-row">
                  <div class="row-content">
                    <input 
                      class="pf-v5-c-form-control volume-input" 
                      type="text" 
                      v-model="volume.containerPath"
                      :placeholder="$t('none')"
                    />
                    <span class="field-label">{{ $t('toHostPath') }}</span>
                    <input 
                      class="pf-v5-c-form-control volume-input" 
                      type="text" 
                      v-model="volume.hostPath"
                      :placeholder="$t('none')"
                    />
                    <select 
                      class="pf-v5-c-form-control mode-select" 
                      v-model="volume.mode"
                    >
                      <option value="">{{ $t('default') }}</option>
                      <option value="rw">{{ $t('readWrite') }}</option>
                      <option value="ro">{{ $t('readOnly') }}</option>
                    </select>
                  </div>
                  <div class="row-actions">
                    <button 
                      class="pf-v5-c-button pf-m-plain action-btn"
                      type="button"
                      @click="removeVolume(index)"
                    >
                      <i class="fas fa-times"></i>
                    </button>
                    <button 
                      class="pf-v5-c-button pf-m-plain action-btn"
                      type="button"
                      @click="addVolume"
                    >
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Environment Variables -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('environment') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <div class="option-container">
                <input 
                  class="pf-v5-c-check__input" 
                  type="checkbox" 
                  id="env-enabled"
                  v-model="formData.envEnabled"
                />
                <label class="pf-v5-c-check__label" for="env-enabled">
                  {{ $t('setContainerEnvironmentVariables') }}
                </label>
              </div>
              <div v-if="formData.envEnabled" class="dynamic-rows">
                <div v-for="(env, index) in formData.envVars" :key="index" class="dynamic-row">
                  <div class="row-content">
                    <span class="field-label">{{ $t('key') }}</span>
                    <input 
                      class="pf-v5-c-form-control env-input" 
                      type="text" 
                      v-model="env.key"
                      :readonly="env.readonly"
                      placeholder="KEY"
                    />
                    <span class="field-label">{{ $t('value') }}</span>
                    <input 
                      class="pf-v5-c-form-control env-input" 
                      type="text" 
                      v-model="env.value"
                      :placeholder="$t('value')"
                    />
                  </div>
                  <div class="row-actions">
                    <button 
                      class="pf-v5-c-button pf-m-plain action-btn"
                      type="button"
                      @click="removeEnvVar(index)"
                      :disabled="env.readonly"
                    >
                      <i class="fas fa-times"></i>
                    </button>
                    <button 
                      class="pf-v5-c-button pf-m-plain action-btn"
                      type="button"
                      @click="addEnvVar"
                    >
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Restart Policy -->
          <div class="pf-v5-c-form__group">
            <div class="pf-v5-c-form__group-label">
              <label class="pf-v5-c-form__label">
                <span class="pf-v5-c-form__label-text">{{ $t('restartPolicy') }}</span>
              </label>
            </div>
            <div class="pf-v5-c-form__group-control">
              <select 
                class="pf-v5-c-form-control restart-select" 
                v-model="formData.restartPolicy"
              >
                <option value="no">{{ $t('no') }}</option>
                <option value="always">{{ $t('always') }}</option>
                <option value="unless-stopped">{{ $t('unlessStopped') }}</option>
                <option value="on-failure">{{ $t('onFailure') }}</option>
              </select>
            </div>
          </div>
        </form>
      </div>

      <div class="pf-v5-c-modal-box__footer">
        <button 
          class="pf-v5-c-button pf-m-link"
          type="button"
          @click="closeModal"
          :disabled="loading"
        >
          {{ $t('cancel') }}
        </button>
        <button 
          class="pf-v5-c-button pf-m-primary"
          type="button"
          @click="runContainer"
          :disabled="loading"
        >
          <i v-if="loading" class="fas fa-spinner fa-spin pf-v5-u-mr-sm"></i>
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
      this.$emit('close')
    }
  }
}
</script>

<style>
/* RunImageModal.vue için Dark Theme CSS */

/* Dark Theme Modal */
.pf-theme-dark .pf-v5-c-backdrop {
  background-color: rgba(0, 0, 0, 0.8);
}

.pf-theme-dark .pf-v5-c-modal-box {
  background-color: var(--app-surface-color, #2d2d2d);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Modal Header */
.pf-theme-dark .pf-v5-c-modal-box__header {
  background-color: rgba(255, 255, 255, 0.05);
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .pf-v5-c-modal-box__title {
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Modal Footer */
.pf-theme-dark .pf-v5-c-modal-box__footer {
  background-color: rgba(255, 255, 255, 0.05);
  border-top-color: var(--app-border-color, #4a4a4a);
}

/* Dark Theme Form Labels */
.pf-theme-dark .pf-v5-c-form__label-text {
  color: var(--app-text-color, #f0f0f0);
  font-weight: 600;
}

/* Dark Theme Form Controls */
.pf-theme-dark .pf-v5-c-form-control {
  background-color: rgba(255, 255, 255, 0.1);
  border-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-form-control:focus {
  border-color: #60a5fa;
  box-shadow: 0 0 0 0.125rem rgba(96, 165, 250, 0.25);
}

.pf-theme-dark .pf-v5-c-form-control:read-only {
  background-color: rgba(255, 255, 255, 0.05);
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .pf-v5-c-form-control option {
  background-color: var(--app-surface-color, #2d2d2d);
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Checkboxes */
.pf-theme-dark .pf-v5-c-check__input {
  accent-color: #0ea5e9;
}

.pf-theme-dark .pf-v5-c-check__label {
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Sliders */
.pf-theme-dark .pf-v5-c-slider__slider {
  background: rgba(255, 255, 255, 0.2);
}

.pf-theme-dark .pf-v5-c-slider__slider::-webkit-slider-thumb {
  background: #0ea5e9;
  border-color: var(--app-surface-color, #2d2d2d);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
}

.pf-theme-dark .pf-v5-c-slider__slider::-moz-range-thumb {
  background: #0ea5e9;
  border-color: var(--app-surface-color, #2d2d2d);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
}

.pf-theme-dark .slider-value {
  color: var(--app-text-color, #f0f0f0);
  font-weight: 600;
}

/* Dark Theme Slider Container */
.pf-theme-dark .slider-container.disabled {
  opacity: 0.4;
}

/* Dark Theme Dynamic Rows */
.pf-theme-dark .dynamic-rows {
  border-color: var(--app-border-color, #4a4a4a);
  background-color: var(--app-surface-color, #2d2d2d);
}

.pf-theme-dark .dynamic-row {
  border-bottom-color: var(--app-border-color, #4a4a4a);
  background-color: var(--app-surface-color, #2d2d2d);
}

.pf-theme-dark .dynamic-row:nth-child(even) {
  background-color: rgba(255, 255, 255, 0.02);
}

.pf-theme-dark .dynamic-row:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

/* Dark Theme Field Labels */
.pf-theme-dark .field-label {
  color: var(--app-text-color, #f0f0f0);
  font-weight: 500;
}

/* Dark Theme Action Buttons */
.pf-theme-dark .action-btn {
  background-color: rgba(255, 255, 255, 0.1);
  border-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .action-btn:hover:not(:disabled) {
  background-color: rgba(255, 255, 255, 0.2);
  border-color: #60a5fa;
  color: #60a5fa;
}

.pf-theme-dark .action-btn:disabled {
  opacity: 0.3;
}

/* Dark Theme Modal Buttons */
.pf-theme-dark .pf-v5-c-button.pf-m-primary {
  background-color: #0ea5e9;
  border-color: #0ea5e9;
  color: white;
}

.pf-theme-dark .pf-v5-c-button.pf-m-primary:hover:not(:disabled) {
  background-color: #0284c7;
  border-color: #0284c7;
}

.pf-theme-dark .pf-v5-c-button.pf-m-primary:disabled {
  background-color: rgba(14, 165, 233, 0.5);
  border-color: rgba(14, 165, 233, 0.5);
  opacity: 0.6;
}

.pf-theme-dark .pf-v5-c-button.pf-m-link {
  background-color: transparent;
  color: #60a5fa;
  border-color: transparent;
}

.pf-theme-dark .pf-v5-c-button.pf-m-link:hover:not(:disabled) {
  color: #93c5fd;
  background-color: rgba(96, 165, 250, 0.1);
}

/* Dark Theme Close Button */
.pf-theme-dark .close-btn {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .close-btn:hover {
  color: var(--app-text-color, #f0f0f0);
  background-color: rgba(255, 255, 255, 0.1);
}

/* Dark Theme Form Groups */
.pf-theme-dark .pf-v5-c-form__group {
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

/* Dark Theme Icons */
.pf-theme-dark .fa-play,
.pf-theme-dark .fa-times,
.pf-theme-dark .fa-plus,
.pf-theme-dark .fa-spinner {
  color: inherit;
}

/* Dark Theme Select Focus */
.pf-theme-dark .protocol-select:focus,
.pf-theme-dark .mode-select:focus,
.pf-theme-dark .restart-select:focus {
  border-color: #60a5fa;
  box-shadow: 0 0 0 0.125rem rgba(96, 165, 250, 0.25);
}
</style>

<style scoped>
.pf-v5-c-backdrop {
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
}

.pf-v5-c-modal-box {
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  max-width: 700px;
  width: 90%;
  height: 95vh;
  display: flex;
  flex-direction: column;
}

.pf-v5-c-modal-box__header {
  padding: 1rem 2rem;
  border-bottom: 1px solid #e5e5e5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fafafa;
}

.pf-v5-c-modal-box__title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #151515;
}

.pf-v5-c-modal-box__body {
  padding: 1rem 2rem;
  flex: 1;
  overflow-y: auto;
}

.pf-v5-c-modal-box__footer {
  padding: 0.75rem 2rem 1rem;
  border-top: 1px solid #e5e5e5;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  background-color: #fafafa;
}

.pf-v5-c-form__group {
  margin-bottom: 0;
  padding: 0.75rem 0;
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 0.75rem;
  align-items: center;
  border-bottom: 1px solid #e8e8e8;
}

.pf-v5-c-form__group:last-child {
  border-bottom: none;
}

.pf-v5-c-form__group-label {
  padding-top: 0.5rem;
}

.pf-v5-c-form__label-text {
  font-size: 0.875rem;
  font-weight: 500;
  color: #000000;
}

.pf-v5-c-form-control {
  padding: 0.375rem 0.75rem;
  border: 1px solid #c7c7c7;
  border-radius: 4px;
  font-size: 0.875rem;
  line-height: 1.5;
  background-color: #ffffff;
  color: #000000;
  transition: border-color 0.15s ease-in-out;
}

.pf-v5-c-form-control option {
  color: #000000;
  background-color: #ffffff;
}

.pf-v5-c-form-control:read-only {
  background-color: #f5f5f5;
  color: #6a6e73;
}

.pf-v5-c-form-control:focus {
  border-color: #06c;
  outline: 0;
  box-shadow: 0 0 0 0.125rem rgba(0, 102, 204, 0.25);
}

/* Memory and CPU Controls */
.memory-control, .cpu-control {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.slider-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
}

.slider-container.disabled {
  opacity: 0.6;
  pointer-events: none;
}

.pf-v5-c-slider__slider {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: #e5e5e5;
  outline: none;
  cursor: pointer;
}

.pf-v5-c-slider__slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #06c;
  cursor: pointer;
  border: 2px solid #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.pf-v5-c-slider__slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #06c;
  cursor: pointer;
  border: 2px solid #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.slider-value {
  font-size: 0.875rem;
  font-weight: 500;
  color: #000000;
  min-width: 80px;
  text-align: right;
}

.pf-v5-c-check__input {
  margin: 0;
  width: 16px;
  height: 16px;
}

/* Option containers */
.option-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.pf-v5-c-check__label {
  font-size: 0.875rem;
  color: #000000;
  margin: 0;
}

/* Dynamic rows - Modern Table Style */
.dynamic-rows {
  border: 1px solid #d2d2d2;
  border-radius: 4px;
  overflow: hidden;
  background-color: #ffffff;
}

.dynamic-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid #e8e8e8;
  background-color: #ffffff;
  transition: background-color 0.1s ease;
}

.dynamic-row:last-child {
  border-bottom: none;
}

.dynamic-row:nth-child(even) {
  background-color: #f9f9f9;
}

.dynamic-row:hover {
  background-color: #f0f8ff;
}

.row-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
}

.row-actions {
  display: flex;
  gap: 0.25rem;
  flex-shrink: 0;
}

.field-label {
  font-size: 0.75rem;
  color: #000000;
  white-space: nowrap;
  font-weight: 500;
}

/* Input sizing */
.port-input {
  width: 80px;
  flex-shrink: 0;
}

.protocol-select {
  width: 90px;
  flex-shrink: 0;
  color: #000000;
}

.protocol-select option {
  color: #000000;
}

.alias-input {
  width: 100px;
  flex-shrink: 0;
}

.env-input {
  flex: 1;
  min-width: 100px;
}

.volume-input {
  flex: 1;
  min-width: 120px;
}

.mode-select {
  width: 100px;
  flex-shrink: 0;
  color: #000000;
}

.mode-select option {
  color: #000000;
}

.restart-select {
  width: 200px;
  color: #000000;
}

.restart-select option {
  color: #000000;
}

/* Action buttons */
.action-btn {
  padding: 0.25rem;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background-color: transparent;
  border: 1px solid #c7c7c7;
  color: #6a6e73;
  transition: all 0.15s ease-in-out;
  flex-shrink: 0;
}

.action-btn:hover:not(:disabled) {
  background-color: #f5f5f5;
  border-color: #06c;
  color: #06c;
}

.action-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.action-btn i {
  font-size: 0.75rem;
}

/* Footer buttons */
.pf-v5-c-button {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 4px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
}

.pf-v5-c-button.pf-m-primary {
  background-color: #06c;
  color: #ffffff;
  border-color: #06c;
}

.pf-v5-c-button.pf-m-primary:hover:not(:disabled) {
  background-color: #004b95;
  border-color: #004b95;
}

.pf-v5-c-button.pf-m-link {
  background-color: transparent;
  color: #06c;
  border-color: transparent;
}

.pf-v5-c-button.pf-m-link:hover:not(:disabled) {
  color: #004b95;
  text-decoration: underline;
}

.pf-v5-c-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 768px) {
  .pf-v5-c-modal-box {
    width: 95%;
    margin: 1rem;
  }
  
  .pf-v5-c-form__group {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  
  .pf-v5-c-form__group-label {
    padding-top: 0;
  }
  
  .memory-control, .cpu-control {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }
  
  .dynamic-row {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }
  
  .row-content {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .row-actions {
    align-self: flex-end;
  }
}
</style>