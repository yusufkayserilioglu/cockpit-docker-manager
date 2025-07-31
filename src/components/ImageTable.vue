<template>
  <div class="pf-v5-c-table-wrapper">
    <div v-if="loading" class="pf-v5-c-empty-state pf-v5-u-p-lg">
      <div class="pf-v5-c-empty-state__content">
        <div class="pf-v5-c-spinner pf-m-xl">
          <span class="pf-v5-c-spinner__clipper"></span>
          <span class="pf-v5-c-spinner__lead-ball"></span>
          <span class="pf-v5-c-spinner__tail-ball"></span>
        </div>
        <h2 class="pf-v5-c-title pf-m-lg">Docker image'ları yükleniyor...</h2>
        <p class="pf-v5-c-empty-state__body">Cockpit.js üzerinden Docker komutları çalıştırılıyor...</p>
      </div>
    </div>

    <div v-else-if="images.length > 0" class="image-grid">
      <div 
        v-for="image in images" 
        :key="image.id" 
        class="pf-v5-c-card image-card"
      >
        <!-- Header -->
        <div class="pf-v5-c-card__header">
          <div class="pf-v5-c-card__header-main">
            <h3 class="pf-v5-c-title pf-m-lg">
              <i class="fas fa-layer-group pf-v5-u-mr-sm"></i>
              {{ getImageRepository(image.name) }}
              <span class="pf-v5-c-label pf-m-blue pf-v5-u-ml-md">
                <span class="pf-v5-c-label__content">
                  <span class="pf-v5-c-label__icon">
                    <i class="fas fa-tag" aria-hidden="true"></i>
                  </span>
                  <span class="pf-v5-c-label__text">{{ image.tags }}</span>
                </span>
              </span>
            </h3>
          </div>
          <div class="pf-v5-c-card__actions">
            <span class="pf-v5-c-label" :class="getSizeClass(image.size)">
              <span class="pf-v5-c-label__content">
                <span class="pf-v5-c-label__icon">
                  <i class="fas fa-hdd" aria-hidden="true"></i>
                </span>
                <span class="pf-v5-c-label__text">{{ image.size }}</span>
              </span>
            </span>
          </div>
        </div>

        <!-- Body - Image Details -->
        <div class="pf-v5-c-card__body">
          <div class="pf-v5-l-grid pf-m-gutter">
            <!-- Basic Info -->
            <div class="pf-v5-l-grid__item pf-m-12-col">
              <div class="pf-v5-c-description-list pf-m-horizontal-on-md">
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
                        title="Image ID'yi kopyala"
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
                        <code class="command-code">{{ image.entrypoint }}</code>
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
                        <code class="command-code">{{ image.command }}</code>
                      </span>
                      <span v-else class="text-muted">Not specified</span>
                    </div>
                  </dd>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer - Actions -->
        <div class="pf-v5-c-card__footer">
          <div class="pf-v5-l-flex pf-m-gap-md pf-m-justify-content-space-between pf-m-align-items-center">
            <!-- Action Buttons -->
            <div class="pf-v5-l-flex pf-m-gap-sm">
              <button 
                class="pf-v5-c-button pf-m-primary"
                type="button"
                @click="handleAction('run', image)"
                title="Bu image'dan container çalıştır"
              >
                <i class="fas fa-play pf-v5-u-mr-sm" aria-hidden="true"></i>Run Container
              </button>
              
              <button 
                class="pf-v5-c-button pf-m-secondary"
                type="button"
                @click="handleAction('pull', image)"
                title="Image'ı güncelle"
              >
                <i class="fas fa-download pf-v5-u-mr-sm" aria-hidden="true"></i>Pull Latest
              </button>
              
              <button 
                class="pf-v5-c-button pf-m-secondary"
                type="button"
                @click="loadInspectData(image)"
                title="Detaylı inspect bilgisi"
              >
                <i class="fas fa-search pf-v5-u-mr-sm" aria-hidden="true"></i>Inspect
              </button>
              
              <button 
                class="pf-v5-c-button pf-m-secondary"
                type="button"
                @click="viewOnRegistry(image)"
                title="Docker Hub'da görüntüle"
              >
                <i class="fas fa-external-link-alt pf-v5-u-mr-sm" aria-hidden="true"></i>Registry
              </button>
            </div>

            <!-- Danger Actions -->
            <div class="pf-v5-l-flex pf-m-gap-sm">
              <button 
                class="pf-v5-c-button pf-m-danger"
                type="button"
                @click="handleAction('remove', image)"
                title="Image'ı sil"
              >
                <i class="fas fa-trash pf-v5-u-mr-sm" aria-hidden="true"></i>Remove
              </button>
            </div>
          </div>
        </div>

        <!-- Inspect Data (if loaded) -->
        <div v-if="image.inspect" class="pf-v5-c-card__expandable-content">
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
                <div class="pf-v5-c-code-block__actions-item">
                  <button 
                    class="pf-v5-c-button pf-m-plain"
                    type="button"
                    @click="image.inspect = null"
                    title="Kapat"
                  >
                    <i class="fas fa-times" aria-hidden="true"></i>
                  </button>
                </div>
              </div>
            </div>
            <div class="pf-v5-c-code-block__content">
              <pre class="pf-v5-c-code-block__pre"><code class="pf-v5-c-code-block__code">{{ image.inspect }}</code></pre>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="pf-v5-c-empty-state pf-v5-u-p-xl">
      <div class="pf-v5-c-empty-state__content">
        <i class="fas fa-layer-group pf-v5-c-empty-state__icon" aria-hidden="true"></i>
        <h2 class="pf-v5-c-title pf-m-lg">Docker image bulunamadı</h2>
        <div class="pf-v5-c-empty-state__body">
          <p>Bu sistem üzeründe hiç Docker image yok veya Cockpit.js bağlantısı sağlanamadı.</p>
          <p><strong>Cockpit.js gereklidir:</strong> Bu uygulama Docker komutlarını çalıştırmak için Cockpit ortamına ihtiyaç duyar.</p>
        </div>
        <div class="pf-v5-c-empty-state__primary">
          <button class="pf-v5-c-button pf-m-primary" type="button" @click="$emit('refresh')">
            <i class="fas fa-sync pf-v5-u-mr-sm" aria-hidden="true"></i>
            Yeniden Dene
          </button>
        </div>
        <div class="pf-v5-c-empty-state__secondary">
          <button class="pf-v5-c-button pf-m-link" type="button" @click="openDockerHub">
            <i class="fas fa-external-link-alt pf-v5-u-mr-sm" aria-hidden="true"></i>
            Docker Hub'a Git
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ImageTable',
  props: {
    images: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  emits: ['image-action', 'refresh'],
  methods: {
    handleAction(action, image) {
      this.$emit('image-action', action, image)
    },

    async loadInspectData(image) {
      if (image.inspect) {
        image.inspect = null // Toggle off
        return
      }

      try {
        // This will be handled by parent component
        this.$emit('image-action', 'inspect', image)
      } catch (error) {
        console.error('Failed to load inspect data:', error)
      }
    },

    getImageRepository(imageName) {
      if (imageName.includes(':')) {
        return imageName.split(':')[0]
      }
      return imageName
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

    formatImageId(id) {
      if (id && id.length > 12) {
        return id.substring(0, 12) + '...'
      }
      return id
    },

    viewOnRegistry(image) {
      const repository = this.getRepositoryFromName(image.name)
      if (repository && repository !== '<none>') {
        const url = `https://hub.docker.com/r/${repository}`
        window.open(url, '_blank')
      }
    },

    openDockerHub() {
      window.open('https://hub.docker.com', '_blank')
    },

    async copyToClipboard(text) {
      try {
        await navigator.clipboard.writeText(text)
        this.showCopySuccess()
      } catch (err) {
        console.error('Clipboard write failed:', err)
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
      const button = event.target.closest('button')
      const originalIcon = button.querySelector('i')
      const originalClass = originalIcon.className
      
      originalIcon.className = 'fas fa-check'
      button.style.color = 'var(--pf-v5-global--success-color--100)'
      
      setTimeout(() => {
        originalIcon.className = originalClass
        button.style.color = ''
      }, 2000)
    }
  }
}
</script>

<style scoped>
.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 1.5rem;
  padding: 1rem;
}

.image-card {
  transition: all 0.3s ease;
  border: 1px solid var(--pf-v5-global--BorderColor--100);
}

.image-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
}

.id-code, .command-code {
  background-color: var(--pf-v5-global--BackgroundColor--200);
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
  font-family: var(--pf-v5-global--FontFamily--monospace);
  word-break: break-all;
}

.command-code {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  white-space: nowrap;
}

.text-muted {
  color: var(--pf-v5-global--Color--200);
  font-style: italic;
}

.pf-v5-c-card__expandable-content {
  border-top: 1px solid var(--pf-v5-global--BorderColor--100);
  padding: 1rem;
  background-color: var(--pf-v5-global--BackgroundColor--200);
}

.pf-v5-c-code-block__pre {
  max-height: 300px;
  overflow-y: auto;
  font-size: 0.75rem;
}

/* Responsive */
@media (max-width: 768px) {
  .image-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
    padding: 0.5rem;
  }
  
  .pf-v5-l-flex {
    flex-direction: column;
    align-items: stretch;
  }
  
  .pf-v5-l-flex button {
    width: 100%;
    margin-bottom: 0.5rem;
  }
}

@media (max-width: 576px) {
  .pf-v5-c-description-list {
    display: block;
  }
  
  .pf-v5-c-description-list__group {
    margin-bottom: 1rem;
  }
}
</style>