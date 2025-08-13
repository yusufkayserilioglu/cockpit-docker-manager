<template>
    <div class="container-details">
        <div v-if="loading" class="pf-v5-c-spinner pf-m-md">
            <span class="pf-v5-c-spinner__clipper"></span>
            <span class="pf-v5-c-spinner__lead-ball"></span>
            <span class="pf-v5-c-spinner__tail-ball"></span>
        </div>

        <div v-else-if="details" class="pf-v5-c-card">
            <div class="pf-v5-c-card__body">

                <!-- Temel Bilgiler -->
                <div class="info-section">
                    <h4>{{ $t('basicInfo') }}</h4>
                    <div class="pf-v5-l-grid pf-m-gutter">

                        <div class="pf-v5-l-grid__item pf-m-12-col">
                            <dl class="pf-v5-c-description-list pf-m-horizontal pf-m-compact">
                                <div class="pf-v5-c-description-list__group">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('containerId') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <code class="container-id-full">{{ details.id }}</code>
                                        <button class="pf-v5-c-button pf-m-link pf-m-inline" type="button"
                                            @click="copyToClipboard(details.id)" :title="$t('copyId')">
                                            <i class="fas fa-copy"></i>
                                        </button>
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('image') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        {{ details.image }}
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group" v-if="details.command">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('command') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <code class="command-full">{{ details.command }}</code>
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('status') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <span class="pf-v5-c-label" :class="{
                                            'pf-m-green': details.running,
                                            'pf-m-red': !details.running
                                        }">
                                            <span class="pf-v5-c-label__content">
                                                <span class="pf-v5-c-label__text">{{ details.state }}</span>
                                            </span>
                                        </span>
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('restartPolicy') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        {{ details.restartPolicy }}
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('createdAt') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        {{ details.created }}
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group" v-if="details.startedAt">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('startedAt') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        {{ details.startedAt }}
                                    </dd>
                                </div>

                                <div class="pf-v5-c-description-list__group" v-if="details.containerSize">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('containerSize') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        {{ details.containerSize }}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                    </div>
                </div>

                <!-- Network Bilgileri -->
                <div class="info-section" v-if="hasNetworkInfo">
                    <h4>{{ $t('networkInfo') }}</h4>
                    <div class="pf-v5-l-grid pf-m-gutter">
                        <div class="pf-v5-l-grid__item pf-m-6-col">
                            <dl class="pf-v5-c-description-list pf-m-horizontal">
                                <div class="pf-v5-c-description-list__group" v-if="details.ipAddress">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('ipAddress') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <code>{{ details.ipAddress }}</code>
                                    </dd>
                                </div>
                                <div class="pf-v5-c-description-list__group" v-if="details.ipPrefixLen">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('ipPrefixLength') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <code>/{{ details.ipPrefixLen }}</code>
                                    </dd>
                                </div>
                                <div class="pf-v5-c-description-list__group" v-if="details.gateway">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('gateway') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <code>{{ details.gateway }}</code>
                                    </dd>
                                </div>
                                <div class="pf-v5-c-description-list__group" v-if="details.macAddress">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('macAddress') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <code>{{ details.macAddress }}</code>
                                    </dd>
                                </div>
                            </dl>
                        </div>
                        <div class="pf-v5-l-grid__item pf-m-6-col">
                            <dl class="pf-v5-c-description-list pf-m-horizontal">
                                <div class="pf-v5-c-description-list__group"
                                    v-if="details.ports && details.ports.length > 0">
                                    <dt class="pf-v5-c-description-list__term">{{ $t('portMappings') }}</dt>
                                    <dd class="pf-v5-c-description-list__description">
                                        <div class="port-list">
                                            <div v-for="port in details.ports" :key="port" class="port-item">
                                                <code>{{ port }}</code>
                                            </div>
                                        </div>
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>

                <!-- No Network Info -->
                <div v-else class="info-section">
                    <h4>{{ $t('networkInfo') }}</h4>
                    <div class="pf-v5-c-empty-state pf-m-sm">
                        <div class="pf-v5-c-empty-state__content">
                            <i class="fas fa-network-wired pf-v5-c-empty-state__icon" aria-hidden="true"></i>
                            <p class="pf-v5-c-empty-state__body">{{ $t('noNetworkInfo') }}</p>
                        </div>
                    </div>
                </div>

                <!-- Resource Usage & Limits -->
                <ResourceLimitsEditor :container-details="details" :container-stats="containerStats"
                    :stats-loading="statsLoading" :cockpit-service="cockpitService" @updated="handleResourceUpdate"
                    @success="(message) => $emit('success', message)" @error="(message) => $emit('error', message)" />

                <!-- Volumes -->
                <div class="info-section" v-if="details.volumes && details.volumes.length > 0">
                    <h4>{{ $t('volumes') }}</h4>
                    <div class="volume-list">
                        <div v-for="volume in details.volumes" :key="volume.destination" class="volume-item">
                            <div class="volume-info">
                                <strong>{{ volume.type }}</strong>:
                                <code>{{ volume.source }}</code> → <code>{{ volume.destination }}</code>
                                <span class="volume-mode">({{ volume.mode }})</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Environment Variables -->
                <div class="info-section" v-if="details.env && details.env.length > 0">
                    <h4>{{ $t('environmentVariables') }}</h4>
                    <div class="env-list">
                        <div v-for="envVar in details.env" :key="envVar" class="env-item">
                            <code>{{ envVar }}</code>
                        </div>
                    </div>
                </div>

                <!-- Container Logs Section -->
                <ContainerLogs 
                    :container="container" 
                    :cockpit-service="cockpitService" 
                />

            </div>
        </div>

        <div v-else-if="error" class="pf-v5-c-alert pf-m-danger">
            <div class="pf-v5-c-alert__icon">
                <i class="fas fa-exclamation-circle"></i>
            </div>
            <p class="pf-v5-c-alert__title">{{ $t('containerDetailsLoadError') }}</p>
            <div class="pf-v5-c-alert__description">{{ error }}</div>
        </div>
    </div>
</template>

<script>
import ResourceLimitsEditor from '@/components/ResourceLimitsEditor.vue'
import ContainerLogs from '@/components/ContainerLogs.vue'

export default {
    name: 'ContainerDetails',
    components: {
        ResourceLimitsEditor,
        ContainerLogs
    },
    computed: {
        hasNetworkInfo() {
            if (!this.details) return false

            return !!(
                this.details.ipAddress ||
                this.details.ipPrefixLen ||
                this.details.gateway ||
                this.details.macAddress ||
                (this.details.ports && this.details.ports.length > 0)
            )
        }
    },
    props: {
        container: {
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
            // Container stats
            containerStats: null,
            statsLoading: false,
            statsInterval: null
        }
    },
    async mounted() {
        await this.loadDetails()
        await this.loadContainerStats()

        // Update container stats periodically (only for running containers)
        if (this.details && this.details.running) {
            this.statsInterval = setInterval(() => {
                this.loadContainerStats()
            }, 10000) // Every 10 seconds
        }
    },

    beforeUnmount() {
        if (this.statsInterval) {
            clearInterval(this.statsInterval)
        }
    },
    methods: {
        async loadDetails() {
            this.loading = true
            this.$emit('loading', true)

            try {
                this.details = await this.cockpitService.getContainerDetails(this.container.id)
                this.error = null
            } catch (error) {
                this.error = error.message
                this.details = null
            } finally {
                this.loading = false
                this.$emit('loading', false)
            }
        },

        async loadContainerStats() {
            if (!this.details || !this.details.running) {
                this.containerStats = null
                return
            }

            this.statsLoading = true

            try {
                const stats = await this.cockpitService.getContainerStats(this.container.id)
                this.containerStats = stats
            } catch (error) {
                this.containerStats = null
            } finally {
                this.statsLoading = false
            }
        },

        async handleResourceUpdate() {
            // Reload details when resource limits are updated
            await this.loadDetails()
        },

        async copyToClipboard(text) {
            try {
                await navigator.clipboard.writeText(text)
                // Show feedback briefly
                this.$emit('success', this.$t('idCopied'))
            } catch (error) {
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
        },

        formatBytes(bytes) {
            if (!bytes || bytes === 0) return '0 Bytes'

            const k = 1024
            const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
            const i = Math.floor(Math.log(bytes) / Math.log(k))

            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
        }
    }
}
</script>

<style>
/* ContainerDetails.vue için Dark Theme CSS */

/* Dark Theme Card */
.pf-theme-dark .container-details .pf-v5-c-card {
  background-color: var(--app-surface-color, #2d2d2d);
  border-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Description Lists */
.pf-theme-dark .pf-v5-c-description-list__term {
  color: var(--app-text-color, #f0f0f0) !important;
  font-weight: 600;
}

.pf-theme-dark .pf-v5-c-description-list__description {
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Code Blocks */
.pf-theme-dark code {
  background-color: rgba(59, 130, 246, 0.2) !important;
  color: #93c5fd !important;
  border: 1px solid #3b82f6;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 500;
  font-family: 'Courier New', monospace;
}

/* Dark Theme Container/Command ID - Özel renkler */
.pf-theme-dark .container-id-full,
.pf-theme-dark .command-full {
  background-color: rgba(3, 11, 15, 0.25) !important;
  color: #7dd3fc !important;
  border: 1px solid #073144;
}

/* Dark Theme Labels */
.pf-theme-dark .pf-v5-c-label.pf-m-green {
  background-color: rgba(34, 197, 94, 0.3) !important;
  font-weight: 600;
}

.pf-theme-dark .pf-v5-c-label.pf-m-red {
  background-color: rgba(239, 68, 68, 0.3) !important;
  color: #f87171 !important;
  font-weight: 600;
}

.pf-theme-dark .pf-v5-c-label__text {
    color: #ffffff !important;
    font-weight: 600;
}

/* Dark Theme Section Headers */
.pf-theme-dark .info-section h4 {
  color: var(--app-text-color, #f0f0f0) !important;
  border-bottom-color: #0ea5e9;
  font-weight: 600;
}

.pf-theme-dark .info-section {
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

/* Dark Theme Volume ve Environment Lists */
.pf-theme-dark .volume-item,
.pf-theme-dark .env-item {
  background-color: rgba(43, 25, 145, 0.08) !important;
  border: 1px solid var(--app-border-color, #4a4a4a);
  color: var(--app-text-color, #f0f0f0) !important;
}

.pf-theme-dark .volume-info {
  color: var(--app-text-color, #f0f0f0) !important;
}

.pf-theme-dark .volume-info strong {
  color: #fbbf24 !important;
}

.pf-theme-dark .volume-mode {
  color: var(--app-text-secondary, #b0b0b0) !important;
}

/* Volume ve Environment code elemanları için özel renkler */
.pf-theme-dark .volume-info code {
  background-color: rgba(16, 185, 129, 0.25) !important;
  color: #cfcaca !important;
  border: 1px solid #1b4e3d;
}

.pf-theme-dark .env-item code {
  background-color: rgba(32, 32, 32, 0.25) !important; 
  color: #bfbedd !important; 
  border: 1px solid #343435;
}

/* Dark Theme Port Items */
.pf-theme-dark .port-item code {
  background-color: rgba(59, 130, 246, 0.3) !important;
  color: #93c5fd !important;
  border: 1px solid #3b82f6;
}

/* Dark Theme Common Elements */
.pf-theme-dark .pf-v5-c-empty-state {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-empty-state__icon {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .pf-v5-c-empty-state__body {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .fa-network-wired {
  color: #06b6d4;
}

.pf-theme-dark .pf-v5-c-button.pf-m-link {
  color: #60a5fa;
}

.pf-theme-dark .pf-v5-c-button.pf-m-link:hover {
  color: #93c5fd;
  background-color: rgba(96, 165, 250, 0.1);
}

.pf-theme-dark .pf-v5-c-alert.pf-m-danger {
  background-color: rgba(220, 38, 38, 0.1);
  border-color: #dc2626;
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-alert.pf-m-danger .pf-v5-c-alert__icon {
  color: #f87171;
}

.pf-theme-dark .pf-v5-c-alert.pf-m-danger .pf-v5-c-alert__title {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-spinner {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .pf-v5-c-spinner__clipper {
  border-color: var(--app-text-secondary, #b0b0b0);
}

</style>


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

/* Description list general settings */
.pf-v5-c-description-list {
    gap: 0.25rem !important;
}

/* Inline button spacing */
.pf-v5-c-button.pf-m-inline {
    margin-left: 0.5rem !important;
    padding: 0.1rem 0.3rem !important;
}

.pf-v5-c-button {
    margin-bottom: 0.5rem !important;
}

/* Compact label setting */
.pf-v5-c-label {
    font-size: 0.875rem !important;
    padding: 0.125rem 0.5rem !important;
}

.container-details {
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

.volume-list,
.env-list {
    max-height: 200px;
    overflow-y: auto;
}

.volume-item,
.env-item {
    padding: 0.5rem;
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    margin-bottom: 0.5rem;
}

.volume-mode {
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

/* Port list styling */
.port-list {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.port-item {
    display: inline-block;
}

.port-item code {
    background: #e3f2fd;
    color: #1565c0;
    border: 1px solid #bbdefb;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
}

/* Improved styling */
.volume-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
}

.volume-info strong {
    color: #f57c00;
    text-transform: uppercase;
    font-size: 0.75rem;
    font-weight: 700;
}

/* Copy button hover effect */
.pf-v5-c-button.pf-m-link.pf-m-inline:hover {
    background-color: rgba(0, 102, 204, 0.1);
    border-radius: 4px;
}

/* Loading state */
.pf-v5-c-spinner {
    display: inline-block;
    margin: 1rem auto;
}
</style>