<template>
  <section class="system-stats">
    <div class="stats-container">
      <!-- CPU Usage -->
      <div class="stat-item">
        <div class="stat-icon">
          <i class="fas fa-microchip"></i>
        </div>
        <div class="stat-content">
          <div class="stat-label">{{ $t('totalCpuUsage') }}</div>
          <div class="stat-value">{{ stats.totalCpuPercent }}%</div>
          <div class="stat-bar">
            <div class="stat-fill cpu-fill" :style="{ width: Math.min(stats.totalCpuPercent, 100) + '%' }"></div>
          </div>
        </div>
      </div>

      <!-- Memory Usage -->
      <div class="stat-item">
        <div class="stat-icon">
          <i class="fas fa-memory"></i>
        </div>
        <div class="stat-content">
          <div class="stat-label">{{ $t('totalMemoryUsage') }}</div>
          <div class="stat-value">{{ stats.totalMemoryPercent }}%</div>
          <div class="stat-sub">{{ formatBytes(stats.totalMemoryUsed) }} / {{ formatBytes(stats.totalMemoryLimit) }}</div>
          <div class="stat-bar">
            <div class="stat-fill memory-fill" :style="{ width: Math.min(stats.totalMemoryPercent, 100) + '%' }"></div>
          </div>
        </div>
      </div>

      <!-- Network I/O -->
      <div class="stat-item">
        <div class="stat-icon">
          <i class="fas fa-network-wired"></i>
        </div>
        <div class="stat-content">
          <div class="stat-label">{{ $t('totalNetworkIO') }}</div>
          <div class="stat-value">{{ formatBytes(stats.totalNetworkRx + stats.totalNetworkTx) }}</div>
          <div class="stat-sub">↓ {{ formatBytes(stats.totalNetworkRx) }} ↑ {{ formatBytes(stats.totalNetworkTx) }}</div>
        </div>
      </div>

      <!-- Disk I/O -->
      <div class="stat-item">
        <div class="stat-icon">
          <i class="fas fa-hdd"></i>
        </div>
        <div class="stat-content">
          <div class="stat-label">{{ $t('totalDiskIO') }}</div>
          <div class="stat-value">{{ formatBytes(stats.totalBlockRead + stats.totalBlockWrite) }}</div>
          <div class="stat-sub">R {{ formatBytes(stats.totalBlockRead) }} W {{ formatBytes(stats.totalBlockWrite) }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { CockpitService } from '@/services/cockpitService.js'

export default {
  name: 'SystemStats',
  data() {
    return {
      stats: {
        totalCpuPercent: 0,
        totalMemoryUsed: 0,
        totalMemoryLimit: 0,
        totalMemoryPercent: 0,
        totalNetworkRx: 0,
        totalNetworkTx: 0,
        totalBlockRead: 0,
        totalBlockWrite: 0,
        containerCount: 0
      },
      loading: false,
      cockpitService: null,
      updateInterval: null
    }
  },
  async mounted() {
    try {
      this.cockpitService = new CockpitService()
      await this.loadStats()
      this.startAutoUpdate()
    } catch (error) {
      console.error('SystemStats init error:', error)
    }
  },
  beforeUnmount() {
    this.stopAutoUpdate()
  },
  methods: {
    async loadStats() {
      if (!this.cockpitService) return

      this.loading = true
      try {
        const systemStats = await this.cockpitService.getSystemStats()
        this.stats = systemStats
      } catch (error) {
        console.error('Stats load error:', error)
      } finally {
        this.loading = false
      }
    },

    startAutoUpdate() {
      this.updateInterval = setInterval(() => {
        this.loadStats()
      }, 5000) // 5 saniyede bir
    },

    stopAutoUpdate() {
      if (this.updateInterval) {
        clearInterval(this.updateInterval)
        this.updateInterval = null
      }
    },

    formatBytes(bytes) {
      if (!bytes || bytes === 0) return '0B'
      
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      
      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + sizes[i]
    }
  }
}
</script>

<style>
/* Dark Theme SystemStats */
.pf-theme-dark .system-stats {
  background-color: var(--app-surface-color, #2d2d2d);
  border-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .stat-item {
  background-color: rgba(255, 255, 255, 0.03);
  border-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .stat-label {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .stat-value {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .stat-sub {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .stat-bar {
  background-color: rgba(255, 255, 255, 0.1);
}

.pf-theme-dark .cpu-fill {
  background-color: #3b82f6;
}

.pf-theme-dark .memory-fill {
  background-color: #10b981;
}

.pf-theme-dark .fa-microchip {
  color: #3b82f6;
}

.pf-theme-dark .fa-memory {
  color: #10b981;
}

.pf-theme-dark .fa-network-wired {
  color: #8b5cf6;
}

.pf-theme-dark .fa-hdd {
  color: #f59e0b;
}

.pf-theme-dark .fa-cube {
  color: #06b6d4;
}
</style>

<style scoped>
.system-stats {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 0.75rem;
}

.stats-container {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
}

.stat-item {
  display: flex;
  align-items: center;
  background-color: white;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 0.5rem;
  min-width: 140px;
  flex: 1;
}

.stat-icon {
  margin-right: 0.5rem;
  font-size: 1.2rem;
  width: 20px;
  text-align: center;
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 0.75rem;
  color: #6c757d;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 0.9rem;
  font-weight: 600;
  color: #212529;
  line-height: 1.2;
}

.stat-sub {
  font-size: 0.7rem;
  color: #6c757d;
  line-height: 1;
}

.stat-bar {
  width: 100%;
  height: 3px;
  background-color: #e9ecef;
  border-radius: 2px;
  margin-top: 0.25rem;
  overflow: hidden;
}

.stat-fill {
  height: 100%;
  transition: width 0.3s ease;
  border-radius: 2px;
}

.cpu-fill {
  background-color: #0066cc;
}

.memory-fill {
  background-color: #28a745;
}

.loading-item {
  border-color: #0066cc;
  background-color: rgba(0, 102, 204, 0.05);
}

/* Icons */
.fa-microchip {
  color: #0066cc;
}

.fa-memory {
  color: #28a745;
}

.fa-network-wired {
  color: #6610f2;
}

.fa-hdd {
  color: #fd7e14;
}

.fa-cube {
  color: #20c997;
}

/* Responsive */
@media (max-width: 768px) {
  .stats-container {
    gap: 0.5rem;
  }

  .stat-item {
    min-width: 120px;
    padding: 0.375rem;
  }

  .stat-icon {
    font-size: 1rem;
    margin-right: 0.375rem;
  }

  .stat-value {
    font-size: 0.8rem;
  }

  .stat-sub {
    font-size: 0.65rem;
  }
}

@media (max-width: 480px) {
  .stats-container {
    flex-direction: column;
  }

  .stat-item {
    width: 100%;
    min-width: unset;
  }
}
</style>