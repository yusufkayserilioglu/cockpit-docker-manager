<template>
  <div class="pf-v5-c-card pf-v5-u-m-md">
    <div class="pf-v5-c-card__title">
      <h3 class="pf-v5-c-title pf-m-lg">
        <i class="fas fa-info-circle pf-v5-u-mr-sm"></i>
        Image Detayları
      </h3>
    </div>
    <div class="pf-v5-c-card__body">
      <div class="pf-v5-l-gallery pf-m-gutter">
        <div class="pf-v5-c-description-list pf-m-horizontal-on-sm">
          <div class="pf-v5-c-description-list__group">
            <dt class="pf-v5-c-description-list__term">
              <span class="pf-v5-c-description-list__text">Image ID</span>
            </dt>
            <dd class="pf-v5-c-description-list__description">
              <div class="pf-v5-c-description-list__text">
                <code class="id-code">{{ formatImageId(image.id) }}</code>
                <button 
                  class="pf-v5-c-button pf-m-plain pf-v5-u-ml-sm"
                  type="button"
                  @click="copyToClipboard(image.id)"
                  title="ID'yi kopyala"
                >
                  <i class="fas fa-copy" aria-hidden="true"></i>
                </button>
              </div>
            </dd>
          </div>
          
          <div class="pf-v5-c-description-list__group">
            <dt class="pf-v5-c-description-list__term">
              <span class="pf-v5-c-description-list__text">Repository</span>
            </dt>
            <dd class="pf-v5-c-description-list__description">
              <div class="pf-v5-c-description-list__text">
                <i class="fas fa-archive pf-v5-u-mr-sm"></i>
                <strong>{{ image.repository || getRepositoryFromName(image.name) }}</strong>
              </div>
            </dd>
          </div>

          <div class="pf-v5-c-description-list__group">
            <dt class="pf-v5-c-description-list__term">
              <span class="pf-v5-c-description-list__text">Tags</span>
            </dt>
            <dd class="pf-v5-c-description-list__description">
              <div class="pf-v5-c-description-list__text">
                <i class="fas fa-tag pf-v5-u-mr-sm"></i>
                <span class="pf-v5-c-label pf-m-blue pf-v5-u-mr-sm">
                  <span class="pf-v5-c-label__content">
                    <span class="pf-v5-c-label__text">{{ image.tags }}</span>
                  </span>
                </span>
              </div>
            </dd>
          </div>

          <div class="pf-v5-c-description-list__group">
            <dt class="pf-v5-c-description-list__term">
              <span class="pf-v5-c-description-list__text">Created</span>
            </dt>
            <dd class="pf-v5-c-description-list__description">
              <div class="pf-v5-c-description-list__text">
                <i class="fas fa-calendar pf-v5-u-mr-sm"></i>
                {{ image.created }}
              </div>
            </dd>
          </div>

          <div class="pf-v5-c-description-list__group">
            <dt class="pf-v5-c-description-list__term">
              <span class="pf-v5-c-description-list__text">Size</span>
            </dt>
            <dd class="pf-v5-c-description-list__description">
              <div class="pf-v5-c-description-list__text">
                <i class="fas fa-hdd pf-v5-u-mr-sm"></i>
                <span class="pf-v5-c-label" :class="getSizeClass(image.size)">
                  <span class="pf-v5-c-label__content">
                    <span class="pf-v5-c-label__text">{{ image.size }}</span>
                  </span>
                </span>
              </div>
            </dd>
          </div>

          <div class="pf-v5-c-description-list__group">
            <dt class="pf-v5-c-description-list__term">
              <span class="pf-v5-c-description-list__text">Architecture</span>
            </dt>
            <dd class="pf-v5-c-description-list__description">
              <div class="pf-v5-c-description-list__text">
                <i class="fas fa-microchip pf-v5-u-mr-sm"></i>
                <span class="pf-v5-c-label pf-m-purple">
                  <span class="pf-v5-c-label__content">
                    <span class="pf-v5-c-label__text">{{ image.architecture || 'amd64' }}</span>
                  </span>
                </span>
              </div>
            </dd>
          </div>

          <div class="pf-v5-c-description-list__group">
            <dt class="pf-v5-c-description-list__term">
              <span class="pf-v5-c-description-list__text">Author</span>
            </dt>
            <dd class="pf-v5-c-description-list__description">
              <div class="pf-v5-c-description-list__text">
                <i class="fas fa-user pf-v5-u-mr-sm"></i>
                <span v-if="image.author">{{ image.author }}</span>
                <span v-else class="text-muted">Unknown</span>
              </div>
            </dd>
          </div>

          <div class="pf-v5-c-description-list__group">
            <dt class="pf-v5-c-description-list__term">
              <span class="pf-v5-c-description-list__text">Entrypoint</span>
            </dt>
            <dd class="pf-v5-c-description-list__description">
              <div class="pf-v5-c-description-list__text">
                <i class="fas fa-door-open pf-v5-u-mr-sm"></i>
                <span v-if="image.entrypoint">
                  <code>{{ image.entrypoint }}</code>
                </span>
                <span v-else class="text-muted">Not specified</span>
              </div>
            </dd>
          </div>

          <div class="pf-v5-c-description-list__group">
            <dt class="pf-v5-c-description-list__term">
              <span class="pf-v5-c-description-list__text">Command</span>
            </dt>
            <dd class="pf-v5-c-description-list__description">
              <div class="pf-v5-c-description-list__text">
                <i class="fas fa-terminal pf-v5-u-mr-sm"></i>
                <span v-if="image.command">
                  <code>{{ image.command }}</code>
                </span>
                <span v-else class="text-muted">Not specified</span>
              </div>
            </dd>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="pf-v5-u-mt-lg">
        <h4 class="pf-v5-c-title pf-m-md pf-v5-u-mb-md">
          <i class="fas fa-bolt pf-v5-u-mr-sm"></i>
          Quick Actions
        </h4>
        <div class="pf-v5-l-flex pf-m-gap-sm pf-m-wrap">
          <button class="pf-v5-c-button pf-m-primary" type="button" @click="runContainer">
            <i class="fas fa-play pf-v5-u-mr-sm"></i>
            Run Container
          </button>
          <button class="pf-v5-c-button pf-m-secondary" type="button" @click="pullLatest">
            <i class="fas fa-download pf-v5-u-mr-sm"></i>
            Pull Latest
          </button>
          <button class="pf-v5-c-button pf-m-secondary" type="button" @click="viewOnRegistry">
            <i class="fas fa-external-link-alt pf-v5-u-mr-sm"></i>
            View on Registry
          </button>
          <button class="pf-v5-c-button pf-m-danger" type="button" @click="removeImage">
            <i class="fas fa-trash pf-v5-u-mr-sm"></i>
            Remove
          </button>
        </div>
      </div>

      <div v-if="image.inspect" class="pf-v5-u-mt-lg">
        <h4 class="pf-v5-c-title pf-m-md pf-v5-u-mb-md">
          <i class="fas fa-code pf-v5-u-mr-sm"></i>
          Raw JSON Output
        </h4>
        <div class="pf-v5-c-code-block">
          <div class="pf-v5-c-code-block__header">
            <div class="pf-v5-c-code-block__actions">
              <div class="pf-v5-c-code-block__actions-item">
                <button 
                  class="pf-v5-c-button pf-m-plain"
                  type="button"
                  @click="copyToClipboard(image.inspect)"
                  title="JSON'u kopyala"
                >
                  <i class="fas fa-copy" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          </div>
          <div class="pf-v5-c-code-block__content">
            <pre class="pf-v5-c-code-block__pre"><code class="pf-v5-c-code-block__code">{{ image.inspect }}</code></pre>
          </div>
        </div>
      </div>

      <div v-else-if="image.expanded" class="pf-v5-u-mt-lg">
        <div class="pf-v5-c-empty-state pf-m-sm">
          <div class="pf-v5-c-empty-state__content">
            <div class="pf-v5-c-spinner pf-m-md">
              <span class="pf-v5-c-spinner__clipper"></span>
              <span class="pf-v5-c-spinner__lead-ball"></span>
              <span class="pf-v5-c-spinner__tail-ball"></span>
            </div>
            <h4 class="pf-v5-c-title pf-m-md">Detay bilgileri yükleniyor...</h4>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ImageDetails',
  props: {
    image: {
      type: Object,
      required: true
    }
  },
  emits: ['image-action'],
  methods: {
    formatImageId(id) {
      // ID'yi daha okunabilir hale getir
      if (id && id.length > 12) {
        return id.substring(0, 12) + '...'
      }
      return id
    },

    getRepositoryFromName(name) {
      if (name && name.includes(':')) {
        return name.split(':')[0]
      }
      return name
    },

    getSizeClass(size) {
      if (!size) return 'pf-m-grey'
      
      const sizeValue = parseFloat(size)
      const unit = size.toLowerCase()
      
      if (unit.includes('gb')) {
        return 'pf-m-red'  // Large
      } else if (unit.includes('mb') && sizeValue > 500) {
        return 'pf-m-orange'  // Medium-large
      } else if (unit.includes('mb')) {
        return 'pf-m-blue'  // Medium
      } else {
        return 'pf-m-green'  // Small
      }
    },

    async copyToClipboard(text) {
      try {
        await navigator.clipboard.writeText(text)
        this.showCopySuccess()
      } catch (err) {
        console.error('Clipboard write failed:', err)
        // Fallback for older browsers
        this.fallbackCopyTextToClipboard(text)
      }
    },

    fallbackCopyTextToClipboard(text) {
      const textArea = document.createElement('textarea')
      textArea.value = text
      textArea.style.top = '0'
      textArea.style.left = '0'
      textArea.style.position = 'fixed'
      textArea.style.opacity = '0'

      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()

      try {
        document.execCommand('copy')
        this.showCopySuccess()
      } catch (err) {
        console.error('Fallback: Could not copy text: ', err)
      }

      document.body.removeChild(textArea)
    },

    showCopySuccess() {
      // Simple toast notification alternatifi
      const button = event.target.closest('button')
      const originalIcon = button.querySelector('i')
      const originalClass = originalIcon.className
      
      originalIcon.className = 'fas fa-check'
      button.style.color = 'var(--pf-v5-global--success-color--100)'
      
      setTimeout(() => {
        originalIcon.className = originalClass
        button.style.color = ''
      }, 2000)
    },

    runContainer() {
      this.$emit('image-action', 'run', this.image)
    },

    pullLatest() {
      this.$emit('image-action', 'pull', this.image)
    },

    removeImage() {
      this.$emit('image-action', 'remove', this.image)
    },

    viewOnRegistry() {
      const repository = this.getRepositoryFromName(this.image.name)
      if (repository) {
        const url = `https://hub.docker.com/r/${repository}`
        window.open(url, '_blank')
      }
    }
  }
}
</script>

<style scoped>
.id-code {
  background-color: var(--pf-v5-global--BackgroundColor--200);
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
  font-family: var(--pf-v5-global--FontFamily--monospace);
}

.text-muted {
  color: var(--pf-v5-global--Color--200);
  font-style: italic;
}

.pf-v5-c-code-block__pre {
  max-height: 300px;
  overflow-y: auto;
}

.pf-v5-c-description-list__group {
  margin-bottom: 1rem;
}

code {
  background-color: var(--pf-v5-global--BackgroundColor--200);
  padding: 0.125rem 0.25rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
  font-family: var(--pf-v5-global--FontFamily--monospace);
}

@media (max-width: 768px) {
  .pf-v5-c-description-list {
    display: block;
  }
  
  .pf-v5-c-description-list__group {
    margin-bottom: 1.5rem;
  }
  
  .pf-v5-c-code-block__pre {
    font-size: 0.75rem;
  }
  
  .pf-v5-l-flex {
    flex-direction: column;
  }
  
  .pf-v5-l-flex .pf-v5-c-button {
    width: 100%;
    margin-bottom: 0.5rem;
  }
}
</style>