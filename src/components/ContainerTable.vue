<template>
  <div class="pf-v5-c-table-wrapper">
    <div v-if="loading" class="pf-v5-c-empty-state pf-v5-u-p-lg">
      <div class="pf-v5-c-empty-state__content">
        <div class="pf-v5-c-spinner pf-m-xl">
          <span class="pf-v5-c-spinner__clipper"></span>
          <span class="pf-v5-c-spinner__lead-ball"></span>
          <span class="pf-v5-c-spinner__tail-ball"></span>
        </div>
        <h2 class="pf-v5-c-title pf-m-lg">Container'lar yükleniyor...</h2>
      </div>
    </div>

    <table v-else class="pf-v5-c-table pf-m-grid-md" role="grid">
      <thead>
        <tr role="row">
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-10">
            <span class="pf-v5-screen-reader">Detayları aç/kapat</span>
          </th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th">Name</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th pf-m-width-15">Image</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th command-column">Command</th>
          <th role="columnheader" scope="col" class="pf-v5-c-table__th state-column">State</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <template v-for="container in containers" :key="container.id">
          <!-- Ana container satırı -->
          <tr role="row">
            <td role="gridcell" class="pf-v5-c-table__td pf-v5-c-table__toggle">
              <button
                class="pf-v5-c-button pf-m-plain"
                type="button"
                @click="toggleDetails(container.id)"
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
              <span>{{ container.command }}</span>
            </td>
            <td role="gridcell" class="pf-v5-c-table__td state-column">
              <span 
                class="pf-v5-c-label"
                :class="{
                  'pf-m-green': container.state === 'running',
                  'pf-m-red': container.state === 'stopped',
                  'pf-m-orange': container.state === 'created',
                  'pf-m-grey': container.state === 'unknown'
                }"
              >
                <span class="pf-v5-c-label__content">
                  <span class="pf-v5-c-label__text">{{ container.state }}</span>
                </span>
              </span>
            </td>
          </tr>
          
          <!-- Detay satırı -->
          <tr v-if="openDetails[container.id]">
            <td colspan="5" style="padding: 20px; background: #f8f9fa;">
              
              <!-- Container Detayları -->
              <div class="pf-v5-c-card">
                <div class="pf-v5-c-card__title">
                  <h3>{{ container.name }} - Container Detayları</h3>
                </div>
                <div class="pf-v5-c-card__body">
                  
                  <!-- Temel Bilgiler -->
                  <div class="pf-v5-l-grid pf-m-gutter">
                    <div class="pf-v5-l-grid__item pf-m-6-col">
                      <dl class="pf-v5-c-description-list">
                        <div class="pf-v5-c-description-list__group">
                          <dt class="pf-v5-c-description-list__term">Container ID</dt>
                          <dd class="pf-v5-c-description-list__description">
                            <span>{{ container.id }}</span>
                          </dd>
                        </div>
                        <div class="pf-v5-c-description-list__group">
                          <dt class="pf-v5-c-description-list__term">Created</dt>
                          <dd class="pf-v5-c-description-list__description">
                            {{ container.created }}
                          </dd>
                        </div>
                        <div class="pf-v5-c-description-list__group">
                          <dt class="pf-v5-c-description-list__term">Status</dt>
                          <dd class="pf-v5-c-description-list__description">
                            {{ container.status }}
                          </dd>
                        </div>
                      </dl>
                    </div>
                    
                    <div class="pf-v5-l-grid__item pf-m-6-col">
                      <dl class="pf-v5-c-description-list">
                        <div class="pf-v5-c-description-list__group">
                          <dt class="pf-v5-c-description-list__term">Ports</dt>
                          <dd class="pf-v5-c-description-list__description">
                            <span>{{ container.ports || 'No ports' }}</span>
                          </dd>
                        </div>
                        <div class="pf-v5-c-description-list__group">
                          <dt class="pf-v5-c-description-list__term">Networks</dt>
                          <dd class="pf-v5-c-description-list__description">
                            {{ container.networks || 'bridge' }}
                          </dd>
                        </div>
                        <div class="pf-v5-c-description-list__group">
                          <dt class="pf-v5-c-description-list__term">CPU / Memory</dt>
                          <dd class="pf-v5-c-description-list__description">
                            {{ container.cpu }} / {{ container.memory }}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>

                  <!-- Action Buttons -->
                  <div class="pf-v5-u-mt-md">
                    <button 
                      class="pf-v5-c-button pf-m-primary pf-m-small pf-v5-u-mr-sm"
                      @click="startContainer(container)"
                      v-if="container.state !== 'running'"
                    >
                      <i class="fas fa-play pf-v5-u-mr-xs"></i>
                      Start
                    </button>
                    
                    <button 
                      class="pf-v5-c-button pf-m-warning pf-m-small pf-v5-u-mr-sm"
                      @click="stopContainer(container)"
                      v-if="container.state === 'running'"
                    >
                      <i class="fas fa-stop pf-v5-u-mr-xs"></i>
                      Stop
                    </button>
                    
                    <button 
                      class="pf-v5-c-button pf-m-secondary pf-m-small pf-v5-u-mr-sm"
                      @click="restartContainer(container)"
                    >
                      <i class="fas fa-redo pf-v5-u-mr-xs"></i>
                      Restart
                    </button>
                    
                    <button 
                      class="pf-v5-c-button pf-m-danger pf-m-small"
                      @click="removeContainer(container)"
                    >
                      <i class="fas fa-trash pf-v5-u-mr-xs"></i>
                      Remove
                    </button>
                  </div>

                </div>
              </div>
              
            </td>
          </tr>
        </template>
      </tbody>
    </table>

    <div v-if="!loading && containers.length === 0" class="pf-v5-c-empty-state">
      <div class="pf-v5-c-empty-state__content">
        <i class="fas fa-cube pf-v5-c-empty-state__icon" aria-hidden="true"></i>
        <h2 class="pf-v5-c-title pf-m-lg">Hiç container bulunamadı</h2>
        <div class="pf-v5-c-empty-state__body">
          Docker container'ları görüntülemek için önce bazı container'lar oluşturun.
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ContainerTable',
  props: {
    containers: {
      type: Array,
      required: true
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
  emits: ['container-updated'],
  data() {
    return {
      openDetails: {}, // Hangi container'ların detayları açık
      currentOpenContainer: null // Şu anda açık olan container ID'si
    }
  },
  methods: {
    toggleDetails(containerId) {
      // Eğer bu container zaten açıksa, kapat
      if (this.openDetails[containerId]) {
        this.openDetails[containerId] = false
        this.currentOpenContainer = null
      } else {
        // Önce tüm detayları kapat
        this.openDetails = {}
        
        // Sadece tıklanan container'ı aç
        this.openDetails[containerId] = true
        this.currentOpenContainer = containerId
      }
    },

    async startContainer(container) {
      try {
        await this.cockpitService.startContainer(container.id)
        this.$emit('container-updated')
      } catch (error) {
        alert('Start hatası: ' + error.message)
      }
    },

    async stopContainer(container) {
      try {
        await this.cockpitService.stopContainer(container.id)
        this.$emit('container-updated')
      } catch (error) {
        alert('Stop hatası: ' + error.message)
      }
    },

    async restartContainer(container) {
      try {
        await this.cockpitService.restartContainer(container.id)
        this.$emit('container-updated')
      } catch (error) {
        alert('Restart hatası: ' + error.message)
      }
    },

    async removeContainer(container) {
      if (confirm(`${container.name} container'ını silmek istediğinizden emin misiniz?`)) {
        try {
          await this.cockpitService.removeContainer(container.id)
          this.$emit('container-updated')
        } catch (error) {
          alert('Remove hatası: ' + error.message)
        }
      }
    }
  }
}
</script>

<style scoped>
    .command-column {
    width: 60%;
    word-wrap: break-word;
    white-space: normal;
    }
    .state-column {
    width: 100px;
    }
    .pf-v5-c-table {
    border-collapse: collapse;
    }
    .pf-v5-c-table tbody tr {
    border-bottom: 2px solid #dee2e6 !important;
    }
    .pf-v5-c-table__td {
    padding: 0.25rem 0.5rem;
    vertical-align: middle;
    border-bottom: 1px solid #dee2e6 !important;
    }
    .pf-v5-c-table__th {
    padding: 0.5rem;
    vertical-align: middle;
    border-bottom: 3px solid #6c757d !important;
    background-color: #f8f9fa;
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
    transform: rotate(0deg) !important;
    transition: transform 0.3s ease !important;
    }
    .pf-v5-c-table__toggle-icon.rotated i {
    transform: rotate(90deg) !important;
    }
    /* Expandable row için farklı stil */
    .pf-v5-c-table__expandable-row td {
    border-bottom: 3px solid #007bff !important;
    background-color: #f8f9fa;
    }
</style>