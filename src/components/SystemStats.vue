<template>
  <section>
    <!-- Simple Charts -->
      <div class="chart-grid">
        <!-- CPU Chart -->
        <div class="chart-item">
          <div class="chart-title">{{ $t('cpuusage') }}</div>
          <div class="chart-current-value">{{ stats.totalCpuPercent }}%</div>
          <div class="chart-wrapper">
            <canvas ref="cpuCanvas" width="700" height="120"></canvas>
          </div>
        </div>

        <!-- Memory Chart -->
        <div class="chart-item">
          <div class="chart-title">{{ $t('memoryusage') }}</div>
          <div class="chart-current-value">
            {{ stats.totalMemoryPercent + '%' + ' ' }}
            <span class="chart-current-sub">{{ formatBytes(stats.totalMemoryUsed) }} / {{ formatBytes(stats.totalMemoryLimit) }}</span>
          </div>

          <div class="chart-wrapper">
            <canvas ref="memoryCanvas" width="700" height="120"></canvas>
          </div>
        </div>
      </div>
  </section>
</template>

<script>
import { CockpitService } from '@/services/cockpitService.js'

export default {
  name: 'SystemStats',
  inject: ['getCockpitTheme', 'onThemeChange'],

  data() {
    return {
      currentTheme: 'light', // tema bilgisini tut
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
      cockpitService: null,
      updateInterval: null,
      cpuData: [],
      memoryData: [],
      timeLabels: [],
      maxDataPoints: 100000
    }
  },
  async mounted() {
    this.cockpitService = new CockpitService()
    await this.loadStats()
    this.initSimpleCharts()
    this.startAutoUpdate()
     if (this.onThemeChange) {
      this.onThemeChange((theme) => {
        this.currentTheme = theme
        this.drawCpuChart()
        this.drawMemoryChart()
      })
    }
    // İlk tema bilgisini al
    if (this.getCockpitTheme) {
      this.currentTheme = this.getCockpitTheme()
    }
  },
  beforeUnmount() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval)
    }
  },
  methods: {
    async loadStats() {
      if (!this.cockpitService) return

      try {
        const systemStats = await this.cockpitService.getSystemStats()
        this.stats = systemStats
      } catch (error) {
        console.error('Stats load error:', error)
      }
    },

    initSimpleCharts() {
      this.cpuData = []
      this.memoryData = []
      this.timeLabels = []
      
      // Draw initial empty charts
      this.drawCpuChart()
      this.drawMemoryChart()
    },

    drawCpuChart() {
      const canvas = this.$refs.cpuCanvas
      if (!canvas) return
      
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      
      // Clear canvas
      ctx.clearRect(0, 0, width, height)
      
      // Draw background
      ctx.fillStyle = this.currentTheme === 'dark'
        ? 'rgba(255, 255, 255, 0.05)'
        : '#ffffff'
      ctx.fillRect(0, 0, width, height)
      
      // Draw grid
      ctx.strokeStyle =  this.currentTheme === 'dark'
      ? '#636363'
      : '#e9ecef'
      ctx.lineWidth = 1
      
      // Horizontal grid lines
      for (let i = 0; i <= 4; i++) {
        const y = (height - 40) * i / 4 + 20
        ctx.beginPath()
        ctx.moveTo(40, y)
        ctx.lineTo(width - 20, y)
        ctx.stroke()
      }
      
      // Y-axis labels
      ctx.fillStyle = this.currentTheme === 'dark'
      ? '#88939E'
      : '#6c757d'
      ctx.font = '12px Arial'
      ctx.textAlign = 'right'
      for (let i = 0; i <= 4; i++) {
        const value = 100 - (i * 25)
        const y = (height - 40) * i / 4 + 25
        ctx.fillText(value + '%', 35, y)
      }
      
      // Draw data line
      if (this.cpuData.length > 1) {
        ctx.strokeStyle =  this.currentTheme === 'dark'
        ? '#84B0F5'
        : '#3b82f6'
        ctx.lineWidth = 2
        ctx.beginPath()
        
        for (let i = 0; i < this.cpuData.length; i++) {
          const x = 40 + (width - 60) * i / Math.max(1, this.cpuData.length - 1)
          const y = height - 20 - (this.cpuData[i] / 100) * (height - 40)
          
          if (i === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }
        ctx.stroke()
        
      }
    },

    drawMemoryChart() {
      const canvas = this.$refs.memoryCanvas
      if (!canvas) return
      
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      
      // Clear canvas
      ctx.clearRect(0, 0, width, height)
      
      // Draw background
      ctx.fillStyle = this.currentTheme === 'dark'
        ? 'rgba(255, 255, 255, 0.05)'
        : '#ffffff'
      ctx.fillRect(0, 0, width, height)
      
      // Draw grid
      ctx.strokeStyle =  this.currentTheme === 'dark'
      ? '#636363'
      : '#e9ecef'
      ctx.lineWidth = 1
      
      // Horizontal grid lines
      for (let i = 0; i <= 4; i++) {
        const y = (height - 40) * i / 4 + 20
        ctx.beginPath()
        ctx.moveTo(40, y)
        ctx.lineTo(width - 20, y)
        ctx.stroke()
      }
      
      // Y-axis labels
      ctx.fillStyle = this.currentTheme === 'dark'
      ? '#88939E'
      : '#6c757d'
      ctx.font = '12px Arial'
      ctx.textAlign = 'right'
      for (let i = 0; i <= 4; i++) {
        const value = 100 - (i * 25)
        const y = (height - 40) * i / 4 + 25
        ctx.fillText(value + '%', 35, y)
      }
      
      // Draw data line
      if (this.memoryData.length > 1) {
        ctx.strokeStyle =  this.currentTheme === 'dark'
        ? '#2AC994'
        : '#10b981'        
        ctx.lineWidth = 2
        ctx.beginPath()
        
        for (let i = 0; i < this.memoryData.length; i++) {
          const x = 40 + (width - 60) * i / Math.max(1, this.memoryData.length - 1)
          const y = height - 20 - (this.memoryData[i] / 100) * (height - 40)
          
          if (i === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }
        ctx.stroke()
        
      }
    },

    updateCharts() {
      const now = new Date().toLocaleTimeString('en-US', { 
        hour12: false,
        hour: '2-digit',
        minute: '2-digit'
      })

      // Add new data points
      this.cpuData.push(this.stats.totalCpuPercent || 0)
      this.memoryData.push(this.stats.totalMemoryPercent || 0)
      this.timeLabels.push(now)

      // Keep only last N data points
      if (this.cpuData.length > this.maxDataPoints) {
        this.cpuData.shift()
        this.memoryData.shift()
        this.timeLabels.shift()
      }

      // Redraw charts
      this.drawCpuChart()
      this.drawMemoryChart()
    },

    startAutoUpdate() {
      this.updateInterval = setInterval(async () => {
        await this.loadStats()
        this.updateCharts()
      }, 1000) // 1 seconds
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

<style scoped>
/* Dark Theme SystemStats */

.pf-theme-dark .cpu-fill {
  background-color: #3b82f6;
}

.pf-theme-dark .memory-fill {
  background-color: #10b981;
}

.pf-theme-dark .fa-memory {
  color: #10b981;
}


.pf-theme-dark .chart-item {
  background-color: rgba(255, 255, 255, 0.05);
  border-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .chart-title {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .chart-current-value {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .chart-current-sub {
  color: var(--app-text-secondary, #b0b0b0);
}
</style>

<style scoped>
.cpu-fill {
  background-color: #0066cc;
}

.memory-fill {
  background-color: #28a745;
}

.chart-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin-top: 1rem;
}

.chart-item {
  background-color: #ffffff;
  border: 1px solid #efe9e9;
  margin-left: 1.2rem;
  margin-right: 1.2rem;
}

.chart-title {
  font-size: 0.75rem;
  font-weight: 600;
  color: #6c757d;
  text-align: center;
  margin-bottom: 0.15rem;
  margin-top: 0.1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.chart-current-value {
  font-size: 1rem;
  font-weight: 700;
  color: #212529;
  text-align: center;
}

.chart-current-sub {
  font-size: 0.7rem;
  color: #6c757d;
  text-align: center;
}

.chart-wrapper {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
}

canvas {
  max-width: 100%;
  height: auto;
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

/* Responsive */
@media (max-width: 768px) {
  .chart-grid {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  canvas {
    width: 300px;
    height: 120px;
  }
}

@media (max-width: 480px) {

  canvas {
    width: 280px;
    height: 100px;
  }
}
</style>