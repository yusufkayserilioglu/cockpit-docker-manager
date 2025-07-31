<template>
  <div class="pf-v5-c-page__main-section">
    <div class="pf-v5-c-content">
      <h1 class="pf-v5-c-title pf-m-2xl">Container ve Image Yönetimi</h1>
      <p class="pf-v5-u-mb-lg">
        <strong>Cockpit.js entegrasyonu</strong> ile gerçek zamanlı Docker container ve image yönetimi
      </p>
    </div>

    <!-- Alert for errors -->
    <div v-if="error" class="pf-v5-c-alert pf-m-danger pf-v5-u-mb-md">
      <div class="pf-v5-c-alert__icon">
        <i class="fas fa-exclamation-circle" aria-hidden="true"></i>
      </div>
      <p class="pf-v5-c-alert__title">
        <strong>Hata!</strong>
      </p>
      <div class="pf-v5-c-alert__description">
        {{ error }}
      </div>
      <div class="pf-v5-c-alert__action">
        <button class="pf-v5-c-button pf-m-plain" type="button" @click="error = null">
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <!-- Success Alert -->
    <div v-if="successMessage" class="pf-v5-c-alert pf-m-success pf-v5-u-mb-md">
      <div class="pf-v5-c-alert__icon">
        <i class="fas fa-check-circle" aria-hidden="true"></i>
      </div>
      <p class="pf-v5-c-alert__title">
        <strong>Başarılı!</strong>
      </p>
      <div class="pf-v5-c-alert__description">
        {{ successMessage }}
      </div>
      <div class="pf-v5-c-alert__action">
        <button class="pf-v5-c-button pf-m-plain" type="button" @click="successMessage = null">
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <!-- Info Alert for Cockpit -->
    <div v-if="!cockpitAvailable" class="pf-v5-c-alert pf-m-info pf-v5-u-mb-md">
      <div class="pf-v5-c-alert__icon">
        <i class="fas fa-info-circle" aria-hidden="true"></i>
      </div>
      <p class="pf-v5-c-alert__title">
        <strong>Cockpit.js Bulunamadı</strong>
      </p>
      <div class="pf-v5-c-alert__description">
        Docker komutları çalıştırılamıyor. Bu uygulama Cockpit web konsolu ortamında çalışmalıdır.
      </div>
    </div>

    <!-- Containers Section -->
    <section class="pf-v5-u-mb-xl">
      <div class="pf-v5-c-card">
        <div class="pf-v5-c-card__title">
          <h2 class="pf-v5-c-title pf-m-xl">
            <i class="fas fa-cube pf-v5-u-mr-sm"></i>
            Containers
            <span class="pf-v5-c-badge pf-m-read pf-v5-u-ml-sm">
              {{ containers.length }}
            </span>
          </h2>
        </div>
        <div class="pf-v5-c-card__body" style="padding: 0;">
          <ContainerTable 
            :containers="containers" 
            :loading="loading.containers"
            :cockpit-service="cockpitService"
            @container-updated="loadContainers"
          />
        </div>
      </div>
    </section>

    <!-- Images Section -->
    <section>
      <div class="pf-v5-c-card">
        <div class="pf-v5-c-card__title">
          <h2 class="pf-v5-c-title pf-m-xl">
            <i class="fas fa-layer-group pf-v5-u-mr-sm"></i>
            Images
            <span class="pf-v5-c-badge pf-m-read pf-v5-u-ml-sm">
              {{ images.length }}
            </span>
          </h2>
        </div>
        <div class="pf-v5-c-card__body" style="padding: 0;">
          <ImageTable 
            :images="images" 
            :loading="loading.images"
            @image-action="handleImageAction"
            @refresh="loadImages"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import ContainerTable from '@/components/ContainerTable.vue'
import ImageTable from '@/components/ImageTable.vue'
import { CockpitService } from '@/services/cockpitService.js'

export default {
  name: 'ContainerManager',
  components: {
    ContainerTable,
    ImageTable
  },
  data() {
    return {
      containers: [],
      images: [],
      loading: {
        containers: false,
        images: false
      },
      error: null,
      successMessage: null,
      cockpitService: null,
      cockpitAvailable: false
    }
  },
  async mounted() {
    this.cockpitService = new CockpitService()
    await this.checkCockpitAvailability()
    await this.loadAll()
  },
  methods: {
    async checkCockpitAvailability() {
      // Check if cockpit is available
      this.cockpitAvailable = typeof window !== 'undefined' && window.cockpit
    },

    async loadAll() {
      await Promise.all([
        this.loadContainers(),
        this.loadImages()
      ])
    },
    
    async loadContainers() {
      this.loading.containers = true
      this.error = null
      
      try {
        this.containers = await this.cockpitService.getContainers()
      } catch (error) {
        this.error = `Container'lar yüklenirken hata oluştu: ${error.message}`
        this.containers = []
      } finally {
        this.loading.containers = false
      }
    },

    async loadImages() {
      this.loading.images = true
      
      try {
        this.images = await this.cockpitService.getImages()
      } catch (error) {
        this.error = `Image'lar yüklenirken hata oluştu: ${error.message}`
        this.images = []
      } finally {
        this.loading.images = false
      }
    },

    // Gereksiz metodları kaldırdım
    // Sadece temel CRUD işlemleri kaldı

    async handleContainerAction(action, container) {
      try {
        this.error = null
        this.successMessage = null

        switch (action) {
          case 'start':
            await this.cockpitService.startContainer(container.id)
            this.successMessage = `Container "${container.name}" başlatıldı`
            break
            
          case 'stop':
            await this.cockpitService.stopContainer(container.id)
            this.successMessage = `Container "${container.name}" durduruldu`
            break
            
          case 'restart':
            await this.cockpitService.restartContainer(container.id)
            this.successMessage = `Container "${container.name}" yeniden başlatıldı`
            break
            
          case 'remove':
            if (confirm(`"${container.name}" container'ını silmek istediğinizden emin misiniz?\n\nBu işlem geri alınamaz!`)) {
              await this.cockpitService.removeContainer(container.id)
              this.successMessage = `Container "${container.name}" silindi`
            } else {
              return
            }
            break
            
          case 'inspect':
            try {
              const inspectData = await this.cockpitService.inspectContainer(container.id)
              container.inspect = inspectData
              this.successMessage = `Container "${container.name}" detayları yüklendi`
              return
            } catch (error) {
              container.inspect = `Inspect bilgileri alınamadı: ${error.message}`
              this.error = `Container inspect başarısız: ${error.message}`
              return
            }
            
          default:
            return
        }
        
        await this.loadContainers()
        
      } catch (error) {
        this.error = `Container işlemi başarısız: ${error.message}`
      }
    },

    async handleImageAction(action, image) {
      try {
        this.error = null
        this.successMessage = null
        
        console.log(`Image action: ${action} on ${image.name}`)

        switch (action) {
          case 'remove':
            if (confirm(`"${image.name}" image'ını silmek istediğinizden emin misiniz?\n\nBu işlem geri alınamaz!`)) {
              await this.cockpitService.removeImage(image.id)
              this.successMessage = `Image "${image.name}" silindi`
            } else {
              return // User cancelled
            }
            break
            
          case 'pull':
            const imageName = image.name.includes('<none>') ? image.repository : image.name
            if (!imageName || imageName === '<none>') {
              this.error = 'Bu image için pull işlemi yapılamaz (name eksik)'
              return
            }
            await this.cockpitService.pullImage(imageName)
            this.successMessage = `Image "${imageName}" güncellendi`
            break
            
          case 'run':
            // For now, just show a message - actual container creation would need more parameters
            this.successMessage = `Container oluşturma özelliği henüz mevcut değil. Docker CLI kullanın: docker run ${image.name}`
            return
            
          case 'inspect':
            try {
              const inspectData = await this.cockpitService.inspectImage(image.id)
              image.inspect = inspectData
              this.successMessage = `Image "${image.name}" detayları yüklendi`
              return // Don't reload images for inspect
            } catch (error) {
              image.inspect = `Inspect bilgileri alınamadı: ${error.message}`
              this.error = `Image inspect başarısız: ${error.message}`
              return
            }
            
          default:
            console.warn(`Unknown image action: ${action}`)
            return
        }
        
        await this.loadImages()
        
      } catch (error) {
        this.error = `Image işlemi başarısız: ${error.message}`
      }
    }
  }
}
</script>

<style scoped>
.pf-v5-c-page__main-section {
  padding: 1.5rem;
}

.pf-v5-c-alert {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .pf-v5-c-page__main-section {
    padding: 1rem;
  }
}
</style>