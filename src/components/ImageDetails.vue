<template>
    <div class="image-details">
        <div v-if="loading" class="pf-v5-c-spinner pf-m-md">
            <span class="pf-v5-c-spinner__clipper"></span>
            <span class="pf-v5-c-spinner__lead-ball"></span>
            <span class="pf-v5-c-spinner__tail-ball"></span>
        </div>

        <div v-else-if="details" class="pf-v5-c-card">
            <div class="pf-v5-c-card__body">

                <!-- Temel Bilgiler -->
                <div class="info-section">
                    <h4>Temel Bilgiler</h4>
                    <div class="pf-v5-l-grid pf-m-gutter">

                        <div class="pf-v5-l-grid__item pf-m-12-col">
                            <dl class="pf-v5-c-description-list pf-m-horizontal pf-m-compact">
                                <div class="pf-v5-c-description-list__group">
                                    <dt class="pf-v5-c-description-list__term">Image ID</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <code class="image-id-full">{{ details.id }}</code>
                                        <button class="pf-v5-c-button pf-m-link pf-m-inline" type="button"
                                            @click="copyToClipboard(details.id)" title="ID'yi kopyala">
                                            <i class="fas fa-copy"></i>
                                        </button>
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group" v-if="details.tags && details.tags.length > 0">
                                    <dt class="pf-v5-c-description-list__term">Tags</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <div class="tag-list">
                                            <span v-for="tag in details.tags" :key="tag" class="pf-v5-c-label pf-m-blue">
                                                <span class="pf-v5-c-label__content">
                                                    <span class="pf-v5-c-label__text">{{ tag }}</span>
                                                </span>
                                            </span>
                                        </div>
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group" v-if="details.entrypoint">
                                    <dt class="pf-v5-c-description-list__term">Entrypoint</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <code class="entrypoint-full">{{ details.entrypoint }}</code>
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group" v-if="details.command">
                                    <dt class="pf-v5-c-description-list__term">Command</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <code class="command-full">{{ details.command }}</code>
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group">
                                    <dt class="pf-v5-c-description-list__term">Oluşturulma</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        {{ details.created }}
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group" v-if="details.author">
                                    <dt class="pf-v5-c-description-list__term">Author</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        {{ details.author }}
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group" v-if="details.size">
                                    <dt class="pf-v5-c-description-list__term">Size</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        {{ details.size }}
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group" v-if="details.architecture">
                                    <dt class="pf-v5-c-description-list__term">Architecture</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        {{ details.architecture }}
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group" v-if="details.os">
                                    <dt class="pf-v5-c-description-list__term">OS</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        {{ details.os }}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                    </div>
                </div>

                <!-- Port Bilgileri -->
                <div class="info-section" v-if="details.exposedPorts && details.exposedPorts.length > 0">
                    <h4>Exposed Ports</h4>
                    <div class="port-list">
                        <div v-for="port in details.exposedPorts" :key="port" class="port-item">
                            <code>{{ port }}</code>
                        </div>
                    </div>
                </div>

                <!-- Environment Variables -->
                <div class="info-section" v-if="details.env && details.env.length > 0">
                    <h4>Environment Variables</h4>
                    <div class="env-list">
                        <div v-for="envVar in details.env" :key="envVar" class="env-item">
                            <code>{{ envVar }}</code>
                        </div>
                    </div>
                </div>

                <!-- Used by Containers -->
                <div class="info-section">
                    <h4>Used by Containers</h4>
                    <div v-if="containersUsingImage && containersUsingImage.length > 0" class="container-list">
                        <div v-for="container in containersUsingImage" :key="container.id" class="container-item">
                            <div class="container-info">
                                <strong>{{ container.name }}</strong>
                                <span 
                                    class="pf-v5-c-label pf-m-small"
                                    :class="getContainerStateLabelClass(container.state)"
                                >
                                    <span class="pf-v5-c-label__content">
                                        <span class="pf-v5-c-label__text">{{ container.state }}</span>
                                    </span>
                                </span>
                            </div>
                            <div class="container-id">
                                <small><code>{{ container.id.substring(0, 12) }}...</code></small>
                            </div>
                        </div>
                    </div>
                    <div v-else class="pf-v5-c-empty-state pf-m-sm">
                        <div class="pf-v5-c-empty-state__content">
                            <i class="fas fa-cube pf-v5-c-empty-state__icon" aria-hidden="true"></i>
                            <p class="pf-v5-c-empty-state__body">Bu image'ı kullanan container bulunamadı</p>
                        </div>
                    </div>
                </div>

            </div>
        </div>

        <div v-else-if="error" class="pf-v5-c-alert pf-m-danger">
            <div class="pf-v5-c-alert__icon">
                <i class="fas fa-exclamation-circle"></i>
            </div>
            <p class="pf-v5-c-alert__title">Image detayları yüklenemedi</p>
            <div class="pf-v5-c-alert__description">{{ error }}</div>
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
        },
        cockpitService: {
            type: Object,
            required: true
        }
    },
    emits: ['loading', 'success', 'error'],
    data() {
        return {
            details: null,
            loading: false,
            error: null,
            containersUsingImage: []
        }
    },
    async mounted() {
        await this.loadDetails()
        await this.loadContainersUsingImage()
    },
    methods: {
        async loadDetails() {
            this.loading = true
            this.$emit('loading', true)

            try {
                this.details = await this.cockpitService.getImageDetails(this.image.id)
                this.error = null
            } catch (error) {
                this.error = error.message
                this.details = null
            } finally {
                this.loading = false
                this.$emit('loading', false)
            }
        },

        async loadContainersUsingImage() {
            try {
                // Tüm container'ları al ve bu image'ı kullananları filtrele
                const allContainers = await this.cockpitService.getContainers()
                this.containersUsingImage = allContainers.filter(container => 
                    container.image === this.image.name || 
                    container.image === this.image.repository + ':' + this.image.tag ||
                    container.image.includes(this.image.id.substring(0, 12))
                )
            } catch (error) {
                console.warn('Containers using image bilgisi alınamadı:', error)
                this.containersUsingImage = []
            }
        },

        getContainerStateLabelClass(state) {
            const classes = {
                'running': 'pf-m-green',
                'stopped': 'pf-m-red', 
                'created': 'pf-m-orange',
                'unknown': 'pf-m-grey'
            }
            return classes[state] || 'pf-m-grey'
        },

        async copyToClipboard(text) {
            try {
                await navigator.clipboard.writeText(text)
                // Kısa süre için feedback göster
                this.$emit('success', 'ID kopyalandı!')
            } catch (error) {
                console.error('Clipboard copy failed:', error)
                // Fallback - select text
                this.selectText(text)
            }
        },

        selectText(text) {
            // Fallback method for older browsers
            const textarea = document.createElement('textarea')
            textarea.value = text
            document.body.appendChild(textarea)
            textarea.select()
            document.execCommand('copy')
            document.body.removeChild(textarea)
        }
    }
}
</script>

<style scoped>
.pf-v5-c-description-list__group {
    margin-bottom: 0.25rem !important;
    margin-top: 0 !important;
}

.pf-v5-c-description-list__term {
    padding-top: 0.125rem !important;
    padding-bottom: 0.125rem !important;
    margin-bottom: 0 !important;
    line-height: 1.2 !important;
}

.pf-v5-c-description-list__description {
    padding-top: 0.125rem !important;
    padding-bottom: 0.125rem !important;
    margin-bottom: 0 !important;
    margin-top: 0 !important;
    line-height: 1.2 !important;
}

/* Description list genel ayarları */
.pf-v5-c-description-list {
    gap: 0.25rem !important;
}

/* Inline button için spacing */
.pf-v5-c-button.pf-m-inline {
    margin-left: 0.5rem !important;
    padding: 0.1rem 0.3rem !important;
}

.pf-v5-c-button {
    margin-bottom: 0.5rem !important;
}

/* Label için kompakt ayar */
.pf-v5-c-label {
    font-size: 0.875rem !important;
    padding: 0.125rem 0.5rem !important;
}

.image-details {
    padding: 0;
}

.info-section {
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid #dee2e6;
}

.info-section:last-child {
    border-bottom: none;
    margin-bottom: 0;
}

.info-section h4 {
    color: #151515;
    font-size: 1.1rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
    padding-bottom: 0.25rem;
    border-bottom: 2px solid #0066cc;
}

.tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
}

.port-list,
.env-list,
.container-list {
    max-height: 200px;
    overflow-y: auto;
}

.port-item,
.env-item {
    padding: 0.5rem;
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    margin-bottom: 0.5rem;
}

.container-item {
    padding: 0.75rem;
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    margin-bottom: 0.5rem;
}

.container-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.25rem;
}

.container-id {
    color: #6c757d;
    font-size: 0.875rem;
}

code {
    background: #f8f9fa;
    padding: 0.125rem 0.25rem;
    border-radius: 3px;
    font-family: 'Courier New', monospace;
    font-size: 0.875rem;
}
</style>