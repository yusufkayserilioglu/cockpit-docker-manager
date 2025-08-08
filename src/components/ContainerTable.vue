<template>
  <div class="pf-v5-c-table-wrapper">
    <div v-if="loading" class="pf-v5-c-empty-state pf-v5-u-p-lg">
      <div class="pf-v5-c-empty-state__content">
        <div class="pf-v5-c-spinner pf-m-xl">
          <span class="pf-v5-c-spinner__clipper"></span>
          <span class="pf-v5-c-spinner__lead-ball"></span>
          <span class="pf-v5-c-spinner__tail-ball"></span>
        </div>
        <h2 class="pf-v5-c-title pf-m-lg">{{ $t('containersLoading') }}</h2>
      </div>
    </div>

    <table v-else class="pf-v5-c-table pf-m-grid-md" role="grid">
      <thead>
        <tr role="row">
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-10">
            <span class="pf-v5-screen-reader">{{ $t('expandCollapse') }}</span>
          </th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th">{{ $t('name') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-15">{{ $t('image') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th command-column">{{ $t('command') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th state-column">{{ $t('state') }}</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-10">{{ $t('actions') }}</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <template v-for="container in (containers || [])" :key="container.id || container.name">
          <!-- Ana container satırı -->
          <tr role="row">
            <td role="gridcell" class="pf-v5-c-table__td pf-v5-c-table__toggle">
              <button
                class="pf-v5-c-button pf-m-plain"
                type="button"
                @click.prevent="toggleDetails(container.id)"
                :aria-expanded="openDetails[container.id]"
              >
                <div class="pf-v5-c-table__toggle-icon" :class="{ 'rotated': openDetails[container.id] }">
                  <i class="fas fa-angle-down" aria-hidden="true"></i>
                </div>
              </button>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td">
              <strong>{{ container.name }}</strong>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td">
              <span>{{ container.image }}</span>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td command-column">
              <span :title="container.command">{{ truncateCommand(container.command) }}</span>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td state-column">
              <span 
                class="pf-v5-c-label"
                :class="getStateLabelClass(container.state)"
              >
                <span class="pf-v5-c-label__content">
                  <span class="pf-v5-c-label__text">{{ container.state }}</span>
                </span>
              </span>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td">
              <div class="action-buttons">
                <button 
                  v-if="container.state !== 'running'"
                  class="pf-v5-c-button pf-m-primary pf-m-small"
                  type="button"
                  @click.prevent="startContainer(container)"
                  :disabled="actionLoading[container.id]"
                  :title="$t('startContainer')"
                >
                  <i class="fas fa-play"></i>
                </button>
                
                <button 
                  v-if="container.state === 'running'"
                  class="pf-v5-c-button pf-m-warning pf-m-small"
                  type="button"
                  @click.prevent="stopContainer(container)"
                  :disabled="actionLoading[container.id]"
                  :title="$t('stopContainer')"
                >
                  <i class="fas fa-stop"></i>
                </button>
                
                <button 
                  class="pf-v5-c-button pf-m-secondary pf-m-small"
                  type="button"
                  @click.prevent="restartContainer(container)"
                  :disabled="actionLoading[container.id]"
                  :title="$t('restartContainer')"
                >
                  <i class="fas fa-redo"></i>
                </button>
                
                <button 
                  class="pf-v5-c-button pf-m-danger pf-m-small"
                  type="button"
                  @click.prevent="removeContainer(container)"
                  :disabled="actionLoading[container.id]"
                  :title="$t('removeContainer')"
                >
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
          
          <!-- Detay satırı -->
          <tr v-if="openDetails[container.id]" class="detail-row">
            <td colspan="6" class="detail-cell">
              <ContainerDetails
                :container="container"
                :cockpit-service="cockpitService"
                @loading="(loading) => updateActionLoading(container.id, loading)"
                @success="(message) => $emit('success', message)"
                @error="(message) => $emit('error', message)"
              />
            </td>
          </tr>
        </template>
      </tbody>
    </table>

    <div v-if="!loading && (!containers || containers.length === 0)" class="pf-v5-c-empty-state">
      <div class="pf-v5-c-empty-state__content">
        <i class="fas fa-cube pf-v5-c-empty-state__icon" aria-hidden="true"></i>
        <h2 class="pf-v5-c-title pf-m-lg">{{ $t('noContainersFound') }}</h2>
        <div class="pf-v5-c-empty-state__body">
          {{ $t('createContainersMessage') }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ContainerDetails from '@/components/ContainerDetails.vue'

export default {
  name: 'ContainerTable',
  components: {
    ContainerDetails
  },
  props: {
    containers: {
      type: Array,
      required: true,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    cockpitService: {
      type: Object,
      required: true
    }
  },
  emits: ['container-updated', 'error', 'success'],
  data() {
    return {
      openDetails: {},
      actionLoading: {},
      savedScrollY: 0
    }
  },
  watch: {
    containers: {
      handler(newContainers, oldContainers) {
        // When container list changes, clean up actionLoading for missing containers only
        if (oldContainers && newContainers) {
          const newIds = newContainers.map(c => c.id)
          const cleanedActionLoading = {}
          
          // Keep loading state only for containers that still exist
          Object.keys(this.actionLoading).forEach(containerId => {
            if (newIds.includes(containerId)) {
              cleanedActionLoading[containerId] = this.actionLoading[containerId]
            }
          })
          
          this.actionLoading = cleanedActionLoading
          
          // If container details are open and container still exists, keep them open
          const openDetailsKeys = Object.keys(this.openDetails).filter(key => this.openDetails[key])
          const newOpenDetails = {}
          
          openDetailsKeys.forEach(containerId => {
            // Keep details open if container still exists in list
            if (newContainers.some(container => container.id === containerId)) {
              newOpenDetails[containerId] = true
            }
          })
          
          this.openDetails = newOpenDetails
        }
      },
      immediate: true
    }
  },
  methods: {
    toggleDetails(containerId) {
      // Save scroll position
      this.savedScrollY = window.scrollY
      
      // Use spread operator for Vue 3 reactivity
      if (this.openDetails[containerId]) {
        this.openDetails = { ...this.openDetails, [containerId]: false }
      } else {
        // Close all details first (only one detail open at a time)
        this.openDetails = { [containerId]: true }
      }
      
      // Always preserve scroll position
      this.preserveScroll()
    },

    preserveScroll() {
      // Multiple safety layers
      this.$nextTick(() => {
        window.scrollTo({ top: this.savedScrollY, behavior: 'instant' })
        
        // Double check - verify again after 50ms
        setTimeout(() => {
          if (window.scrollY !== this.savedScrollY) {
            window.scrollTo({ top: this.savedScrollY, behavior: 'instant' })
          }
        }, 50)
      })
    },

    getStateLabelClass(state) {
      const classes = {
        'running': 'pf-m-green',
        'stopped': 'pf-m-red', 
        'created': 'pf-m-orange',
        'unknown': 'pf-m-grey'
      }
      return classes[state] || 'pf-m-grey'
    },

    truncateCommand(command) {
      if (!command) return ''
      return command.length > 50 ? command.substring(0, 50) + '...' : command
    },

    async startContainer(container) {
      this.savedScrollY = window.scrollY
      this.actionLoading = { ...this.actionLoading, [container.id]: true }
      try {
        await this.cockpitService.startContainer(container.id)
        this.$emit('container-updated')
      } catch (error) {
        this.showError(this.$t('startError') + ': ' + error.message)
      } finally {
        this.actionLoading = { ...this.actionLoading, [container.id]: false }
        this.preserveScroll()
      }
    },

    async stopContainer(container) {
      this.savedScrollY = window.scrollY
      this.actionLoading = { ...this.actionLoading, [container.id]: true }
      try {
        await this.cockpitService.stopContainer(container.id)
        this.$emit('container-updated')
      } catch (error) {
        this.showError(this.$t('stopError') + ': ' + error.message)
      } finally {
        this.actionLoading = { ...this.actionLoading, [container.id]: false }
        this.preserveScroll()
      }
    },

    async restartContainer(container) {
      this.savedScrollY = window.scrollY
      this.actionLoading = { ...this.actionLoading, [container.id]: true }
      try {
        await this.cockpitService.restartContainer(container.id)
        this.$emit('container-updated')
      } catch (error) {
        this.showError(this.$t('restartError') + ': ' + error.message)
      } finally {
        this.actionLoading = { ...this.actionLoading, [container.id]: false }
        this.preserveScroll()
      }
    },

    async removeContainer(container) {
      const confirmMessage = `${container.name} ${this.$t('confirmContainerRemove')}`
      if (confirm(confirmMessage)) {
        this.savedScrollY = window.scrollY
        this.actionLoading = { ...this.actionLoading, [container.id]: true }
        try {
          await this.cockpitService.removeContainer(container.id)
          this.$emit('container-updated')
        } catch (error) {
          this.showError(this.$t('removeError') + ': ' + error.message)
        } finally {
          this.actionLoading = { ...this.actionLoading, [container.id]: false }
          this.preserveScroll()
        }
      }
    },

    updateActionLoading(containerId, loading) {
      this.actionLoading = { ...this.actionLoading, [containerId]: loading }
    },

    showError(message) {
      // Send error to parent component
      this.$emit('error', message)
    }
  }
}
</script>

<style scoped>
  .command-column {
  width: 40%;
}

.state-column {
  width: 100px;
}

/* Control all scroll movements */
html {
  scroll-behavior: auto !important; /* No smooth scroll */
}

body {
  scroll-behavior: auto !important;
}

/* Prevent sudden visual changes in container table */
.pf-v5-c-table tbody tr {
  transition: none !important; /* No transitions */
}

.detail-row {
  transition: none !important;
}

.pf-v5-c-table {
  border-collapse: collapse;
}

.pf-v5-c-table tbody tr {
  border-bottom: 2px solid #dee2e6;
}

.pf-v5-c-table__td {
  padding: 0.5rem;
  vertical-align: middle;
  border-bottom: 1px solid #dee2e6;
}

.pf-v5-c-table__th {
  padding: 0.75rem 0.5rem;
  vertical-align: middle;
  border-bottom: 3px solid #6c757d;
  background-color: #f8f9fa;
  font-weight: 600;
}

.pf-v5-c-table__toggle {
  text-align: center;
  vertical-align: middle;
}

.pf-v5-c-table__toggle-icon {
  transition: transform 0.3s ease;
  display: inline-block;
}

.pf-v5-c-table__toggle-icon i {
  transform: rotate(0deg);
  transition: transform 0.3s ease;
}

.pf-v5-c-table__toggle-icon.rotated i {
  transform: rotate(90deg);
}

.detail-row {
  background-color: #f8f9fa;
}

.detail-cell {
  padding: 1.5rem;
  border-bottom: 3px solid #007bff;
}

.action-buttons {
  display: flex;
  gap: 0.25rem;
  justify-content: flex-start;
}

.action-buttons .pf-v5-c-button {
  min-width: 2rem;
  padding: 0.25rem 0.5rem;
}

/* Prevent page jumps */
.pf-v5-c-button:focus {
  outline: 2px solid #0066cc;
  outline-offset: 2px;
}

@media (max-width: 768px) {
  .action-buttons {
    flex-direction: column;
    gap: 0.125rem;
  }
  
  .command-column {
    width: 30%;
  }
}
</style>