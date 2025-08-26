class CockpitService {
  constructor() {
    this.cockpit = null
    this.init()
  }

  init() {
    if (typeof window !== 'undefined' && window.cockpit) {
      this.cockpit = window.cockpit
    } else {
      this.loadCockpitScript()
    }
  }

  loadCockpitScript() {
    try {
      const script = document.createElement('script')
      script.src = '../base1/cockpit.js'
      script.onload = () => {
        if (window.cockpit) {
          this.cockpit = window.cockpit
        }
      }
      document.head.appendChild(script)
    } catch (error) {
      console.warn('Cockpit.js yüklenemedi:', error)
    }
  }

  async executeCommand(command, args = [], options = {}) {
    return new Promise((resolve, reject) => {
      if (!this.cockpit) {
        reject(new Error('Cockpit.js not available. This app requires Cockpit environment.'))
        return
      }

      try {
        const proc = this.cockpit.spawn([command, ...args], {
          err: 'message',
          ...options
        })

        let output = ''
        let errorOutput = ''

        proc.stream((data) => {
          output += data
        })

        proc.fail((err) => {
          errorOutput = err
          reject(new Error(`Command failed: ${errorOutput}`))
        })

        proc.done(() => {
          resolve(output.trim())
        })
      } catch (error) {
        reject(new Error(`Command execution error: ${error.message}`))
      }
    })
  }

  async getContainers() {
    try {
      const output = await this.executeCommand('docker', [
        'ps', '-a', '--no-trunc', '--format',
        '{{.ID}}\t{{.Names}}\t{{.Image}}\t{{.Command}}\t{{.Status}}\t{{.Ports}}\t{{.CreatedAt}}'
      ])

      const containers = this.parseContainers(output)
      return Array.isArray(containers) ? containers : []
    } catch (error) {
      console.error('Docker containers error:', error)
      throw new Error(`Docker container listesi alınamadı: ${error.message}`)
    }
  }

  async getImages() {
    try {
      const output = await this.executeCommand('docker', [
        'images', '--format',
        '{{.ID}}\t{{.Repository}}\t{{.Tag}}\t{{.CreatedAt}}\t{{.Size}}'
      ])

      return this.parseImages(output)
    } catch (error) {
      throw new Error(`Docker image listesi alınamadı: ${error.message}`)
    }
  }

  async getContainerDetails(containerId) {
    try {
      const output = await this.executeCommand('docker', ['inspect', containerId])
      const inspectData = JSON.parse(output)[0]

      const networks = inspectData.NetworkSettings?.Networks || {}
      const networkName = Object.keys(networks)[0] || 'bridge'
      const networkInfo = networks[networkName] || {}

      const mounts = inspectData.Mounts || []
      const volumes = mounts.map(mount => ({
        source: mount.Source,
        destination: mount.Destination,
        type: mount.Type,
        mode: mount.Mode
      }))

      // Port mappings'i parse et
      const ports = []
      const portBindings = inspectData.NetworkSettings?.Ports || {}
      Object.keys(portBindings).forEach(containerPort => {
        const hostPorts = portBindings[containerPort]
        if (hostPorts) {
          hostPorts.forEach(hostPort => {
            ports.push(`${hostPort.HostIp || '0.0.0.0'}:${hostPort.HostPort}->${containerPort}`)
          })
        } else {
          ports.push(containerPort)
        }
      })

      // Container size'ı al (eğer mümkünse)
      let containerSize = null
      try {
        const sizeOutput = await this.executeCommand('docker', ['inspect', '--format', '{{.SizeRw}}', containerId])
        if (sizeOutput && sizeOutput !== '<no value>') {
          containerSize = this.formatBytes(parseInt(sizeOutput))
        }
      } catch (error) {
        // Size bilgisi alınamadı, önemli değil
      }

      return {
        id: inspectData.Id,
        name: inspectData.Name?.replace('/', ''),
        image: inspectData.Config?.Image,
        imageId: inspectData.Image,
        command: inspectData.Config?.Cmd?.join(' ') || inspectData.Path || '',
        created: new Date(inspectData.Created).toLocaleString('tr-TR'),
        state: inspectData.State?.Status,
        running: inspectData.State?.Running,
        startedAt: inspectData.State?.StartedAt ? new Date(inspectData.State.StartedAt).toLocaleString('tr-TR') : null,
        finishedAt: inspectData.State?.FinishedAt ? new Date(inspectData.State.FinishedAt).toLocaleString('tr-TR') : null,
        restartPolicy: inspectData.HostConfig?.RestartPolicy?.Name || 'no',
        ipAddress: networkInfo.IPAddress || '',
        ipPrefixLen: networkInfo.IPPrefixLen || networkInfo.PrefixLen || '',
        gateway: networkInfo.Gateway || '',
        macAddress: networkInfo.MacAddress || '',
        volumes: volumes,
        ports: ports,
        memoryLimit: inspectData.HostConfig?.Memory || 0,
        cpuShares: inspectData.HostConfig?.CpuShares || 0,
        containerSize: containerSize,
        env: inspectData.Config?.Env || []
      }
    } catch (error) {
      throw new Error(`Container detayları alınamadı: ${error.message}`)
    }
  }

  async getImageDetails(imageId) {
    try {
      const output = await this.executeCommand('docker', ['inspect', imageId])
      const inspectData = JSON.parse(output)[0]

      // RepoTags'den tag bilgilerini al
      const tags = inspectData.RepoTags || []

      // Config bilgilerini al
      const config = inspectData.Config || {}

      // Exposed ports'u parse et
      const exposedPorts = []
      if (config.ExposedPorts) {
        Object.keys(config.ExposedPorts).forEach(port => {
          exposedPorts.push(port)
        })
      }

      // Entrypoint ve Cmd'yi string'e çevir
      const entrypoint = config.Entrypoint ?
        (Array.isArray(config.Entrypoint) ? config.Entrypoint.join(' ') : config.Entrypoint) : null
      const command = config.Cmd ?
        (Array.isArray(config.Cmd) ? config.Cmd.join(' ') : config.Cmd) : null

      return {
        id: inspectData.Id,
        tags: tags,
        entrypoint: entrypoint,
        command: command,
        created: new Date(inspectData.Created).toLocaleString('tr-TR'),
        author: inspectData.Author || '',
        size: inspectData.Size ? this.formatBytes(inspectData.Size) : '',
        architecture: inspectData.Architecture || '',
        os: inspectData.Os || '',
        exposedPorts: exposedPorts,
        env: config.Env || [],
        workingDir: config.WorkingDir || '',
        user: config.User || ''
      }
    } catch (error) {
      throw new Error(`Image detayları alınamadı: ${error.message}`)
    }
  }

  async getContainerStats(containerId) {
    try {
      const output = await this.executeCommand('docker', ['stats', '--no-stream', '--format',
        '{{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}', containerId])

      const lines = output.split('\n').filter(line => line.trim())
      if (lines.length === 0) return null

      const parts = lines[0].split('\t')
      const memUsage = parts[2] || '0B / 0B'
      const [memUsed, memTotal] = memUsage.split(' / ')

      return {
        cpuPercentage: parseFloat(parts[1]?.replace('%', '') || '0'),
        memoryUsage: memUsed || '0B',
        memoryLimit: memTotal || '0B',
        memoryPercentage: parseFloat(parts[3]?.replace('%', '') || '0')
      }
    } catch (error) {
      console.error('Container stats error:', error)
      return null
    }
  }

  // Helper method for formatting bytes
  formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 Bytes'

    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  async getContainerLogs(containerId, lines = null, since = null) {
    try {
      const args = ['logs']

      if (lines && lines > 0) {
        // İlk yükleme için hızlı başlatma - sadece son X satır
        args.push('--tail', lines.toString())
      }

      if (since) {
        // Belirli bir zamandan itibaren logları al (timezone safe)
        args.push('--since', since)
      }

      // Timestamps ekle
      args.push('--timestamps', containerId)

      const output = await this.executeCommand('docker', args)
      return output
    } catch (error) {
      throw new Error(`Container logları alınamadı: ${error.message}`)
    }
  }

  // Sistem zamanını al (timezone safe)
  async getSystemTime() {
    try {
      const output = await this.executeCommand('date', ['+%Y-%m-%dT%H:%M:%S'])
      return output.trim()
    } catch (error) {
      console.error('Sistem zamanı alınamadı:', error)
      // Fallback: ISO string kullan
      return new Date().toISOString().split('.')[0]
    }
  }

  // Container yönetim metodları
  async startContainer(containerId) {
    try {
      await this.executeCommand('docker', ['start', containerId])
      return true
    } catch (error) {
      throw new Error(`Container başlatma başarısız: ${error.message}`)
    }
  }

  async stopContainer(containerId) {
    try {
      await this.executeCommand('docker', ['stop', containerId])
      return true
    } catch (error) {
      throw new Error(`Container durdurma başarısız: ${error.message}`)
    }
  }

  async restartContainer(containerId) {
    try {
      await this.executeCommand('docker', ['restart', containerId])
      return true
    } catch (error) {
      throw new Error(`Container yeniden başlatma başarısız: ${error.message}`)
    }
  }

  async updateResourceLimits(containerId, memory, cpuShares) {
    try {
      const args = ['update']

      if (memory && memory.trim() !== '') {
        args.push('--memory', memory.trim())
      }

      if (cpuShares && cpuShares.toString().trim() !== '') {
        args.push('--cpu-shares', cpuShares.toString().trim())
      }

      if (args.length === 1) {
        throw new Error('En az bir resource limit belirtilmelidir')
      }

      args.push(containerId)

      await this.executeCommand('docker', args)
      return true
    } catch (error) {
      throw new Error(`Resource limitleri güncellenemedi: ${error.message}`)
    }
  }

  async removeContainer(containerId) {
    try {
      await this.executeCommand('docker', ['rm', '-f', containerId])
      return true
    } catch (error) {
      throw new Error(`Container silme başarısız: ${error.message}`)
    }
  }

  // Image yönetim metodları
  async removeImage(imageId) {
    try {
      await this.executeCommand('docker', ['rmi', imageId])
      return true
    } catch (error) {
      throw new Error(`Image silme başarısız: ${error.message}`)
    }
  }

  async pullImage(imageName) {
    try {
      await this.executeCommand('docker', ['pull', imageName])
      return true
    } catch (error) {
      throw new Error(`Image çekme başarısız: ${error.message}`)
    }
  }

  async getSystemStats() {
    try {
      // Running container'ları al
      const runningContainers = await this.getRunningContainers()

      // Sistem RAM'ini al
      const systemMemory = await this.getSystemMemory()

      if (runningContainers.length === 0) {
        return {
          totalCpuPercent: 0,
          totalMemoryUsed: 0,
          totalMemoryLimit: systemMemory,
          totalMemoryPercent: 0,
          totalNetworkRx: 0,
          totalNetworkTx: 0,
          totalBlockRead: 0,
          totalBlockWrite: 0,
          containerCount: 0
        }
      }

      // Sadece basit stats formatını kullan
      const output = await this.executeCommand('docker', [
        'stats', '--no-stream', '--format',
        '{{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}\t{{.NetIO}}\t{{.BlockIO}}',
        ...runningContainers.map(c => c.id)
      ])

      const lines = output.split('\n').filter(line => line.trim())

      let totalCpuPercent = 0
      let totalMemoryUsed = 0
      let totalNetworkRx = 0
      let totalNetworkTx = 0
      let totalBlockRead = 0
      let totalBlockWrite = 0

      lines.forEach((line) => {
        const parts = line.split('\t')

        if (parts.length >= 4) {
          // CPU
          const cpuPercent = parseFloat(parts[1]?.replace('%', '') || '0')
          totalCpuPercent += cpuPercent

          // Memory - sadece kullanılan kısmı al
          const memUsage = parts[2] || '0B / 0B'
          const [memUsed] = memUsage.split(' / ')
          const memUsedBytes = this.parseBytes(memUsed || '0B')
          totalMemoryUsed += memUsedBytes

          // Network I/O (eğer varsa)
          if (parts[4]) {
            const netIO = parts[4] || '0B / 0B'
            const [netRx, netTx] = netIO.split(' / ')
            totalNetworkRx += this.parseBytes(netRx || '0B')
            totalNetworkTx += this.parseBytes(netTx || '0B')
          }

          // Block I/O (eğer varsa)
          if (parts[5]) {
            const blockIO = parts[5] || '0B / 0B'
            const [blockRead, blockWrite] = blockIO.split(' / ')
            totalBlockRead += this.parseBytes(blockRead || '0B')
            totalBlockWrite += this.parseBytes(blockWrite || '0B')
          }
        }
      })

      // Sistem RAM'ine göre yüzdeyi hesapla
      const totalMemoryPercent = systemMemory > 0 ? (totalMemoryUsed / systemMemory) * 100 : 0

      return {
        totalCpuPercent: Math.round(totalCpuPercent * 10) / 10,
        totalMemoryUsed,
        totalMemoryLimit: systemMemory,
        totalMemoryPercent: Math.round(totalMemoryPercent * 10) / 10,
        totalNetworkRx,
        totalNetworkTx,
        totalBlockRead,
        totalBlockWrite,
        containerCount: lines.length
      }
    } catch (error) {
      console.error('System stats error:', error)
      return {
        totalCpuPercent: 0,
        totalMemoryUsed: 0,
        totalMemoryLimit: 0,
        totalMemoryPercent: 0,
        totalNetworkRx: 0,
        totalNetworkTx: 0,
        totalBlockRead: 0,
        totalBlockWrite: 0,
        containerCount: 0
      }
    }
  }

  // Sistem toplam RAM'ini al
  async getSystemMemory() {
    try {
      const output = await this.executeCommand('free', ['-b'])
      const lines = output.split('\n')
      const memLine = lines.find(line => line.startsWith('Mem:'))

      if (memLine) {
        const parts = memLine.split(/\s+/)
        const totalMemory = parseInt(parts[1]) // Total memory in bytes
        return totalMemory
      }

      // Fallback: /proc/meminfo'dan oku
      const memInfoOutput = await this.executeCommand('cat', ['/proc/meminfo'])
      const memTotalLine = memInfoOutput.split('\n').find(line => line.startsWith('MemTotal:'))

      if (memTotalLine) {
        const match = memTotalLine.match(/MemTotal:\s*(\d+)\s*kB/)
        if (match) {
          return parseInt(match[1]) * 1024 // Convert kB to bytes
        }
      }

      return 0
    } catch (error) {
      console.error('System memory detection error:', error)
      return 0
    }
  }

  // Bytes parse etmek için helper metod - Geliştirilmiş
  parseBytes(bytesStr) {
    if (!bytesStr || bytesStr === '0B' || bytesStr === '--') return 0

    // Docker farklı formatlar kullanabilir: 1.5MB, 1.5MiB, 1500kB, etc.
    const units = {
      'B': 1, 'kB': 1000, 'MB': 1000000, 'GB': 1000000000, 'TB': 1000000000000,
      'KiB': 1024, 'MiB': 1048576, 'GiB': 1073741824, 'TiB': 1099511627776
    }

    // Regex ile sayı ve birim ayır
    const match = bytesStr.trim().match(/^([\d.]+)\s*([A-Za-z]+)$/)

    if (match) {
      const value = parseFloat(match[1])
      const unit = match[2]
      const result = value * (units[unit] || 1)
      return result
    }

    return 0
  }

  // Container çalıştırma metodu - YENİ
  async runContainer(config) {
    try {
      const args = ['run']

      // Detached mode (arka planda çalıştır)
      args.push('-d')

      // Container name
      if (config.containerName) {
        args.push('--name', config.containerName)
      }

      // Memory limit
      if (config.memoryLimit) {
        args.push('--memory', config.memoryLimit)
      }

      // CPU shares
      if (config.cpuShares) {
        args.push('--cpu-shares', config.cpuShares.toString())
      }

      // Interactive terminal
      if (config.withTerminal) {
        args.push('-it')
      }

      // Links
      if (config.links && config.links.length > 0) {
        config.links.forEach(link => {
          if (link.container) {
            const linkStr = link.alias ? `${link.container}:${link.alias}` : link.container
            args.push('--link', linkStr)
          }
        })
      }

      // Port mappings
      if (config.ports && config.ports.length > 0) {
        config.ports.forEach(port => {
          if (port.containerPort && port.hostPort) {
            const portStr = `${port.hostPort}:${port.containerPort}/${port.protocol}`
            args.push('-p', portStr)
          }
        })
      }

      // Volume mounts
      if (config.volumes && config.volumes.length > 0) {
        config.volumes.forEach(volume => {
          if (volume.containerPath && volume.hostPath) {
            let volumeStr = `${volume.hostPath}:${volume.containerPath}`
            if (volume.mode) {
              volumeStr += `:${volume.mode}`
            }
            args.push('-v', volumeStr)
          }
        })
      }

      // Environment variables
      if (config.envVars && config.envVars.length > 0) {
        config.envVars.forEach(env => {
          if (env.key && env.value) {
            args.push('-e', `${env.key}=${env.value}`)
          }
        })
      }

      // Restart policy
      if (config.restartPolicy && config.restartPolicy !== 'no') {
        args.push('--restart', config.restartPolicy)
      }

      // Image name
      args.push(config.imageName)

      // Command
      if (config.command && config.command.trim()) {
        const commandParts = config.command.split(' ')
        args.push(...commandParts)
      }

      // Docker run komutunu çalıştır
      const output = await this.executeCommand('docker', args)
      return output // Container ID döner
    } catch (error) {
      throw new Error(`Container çalıştırma başarısız: ${error.message}`)
    }
  }

  // Running containers'ı al (Link dropdown için)
  async getRunningContainers() {
    try {
      const output = await this.executeCommand('docker', [
        'ps', '--format', '{{.ID}}\t{{.Names}}'
      ])

      const lines = output.split('\n').filter(line => line.trim())

      return lines.map(line => {
        const parts = line.split('\t')
        return {
          id: parts[0] || '',
          name: parts[1] || ''
        }
      })
    } catch (error) {
      console.error('Running containers error:', error)
      return []
    }
  }

  // Parser metodları - temizlenmiş
  parseContainers(output) {
    try {
      if (!output || typeof output !== 'string') {
        return []
      }

      const lines = output.split('\n').filter(line => line.trim())

      if (lines.length === 0) return []

      return lines.map(line => {
        const parts = line.split('\t')

        return {
          id: parts[0] || '',
          name: parts[1] || '',
          image: parts[2] || 'unknown',
          command: parts[3] || '',
          status: parts[4] || '',
          ports: parts[5] || '',
          created: parts[6] || '',
          state: this.getStateFromStatus(parts[4] || '')
        }
      })
    } catch (error) {
      console.error('Parse containers error:', error)
      return []
    }
  }

  parseImages(output) {
    const lines = output.split('\n').filter(line => line.trim())

    if (lines.length === 0) return []

    return lines.map(line => {
      const parts = line.split('\t')
      const repository = parts[1] || ''
      const tag = parts[2] || 'latest'

      return {
        id: parts[0] || '',
        name: repository === '<none>' ? '<none>:<none>' : `${repository}:${tag}`,
        repository,
        tag,
        created: parts[3] || '',
        size: parts[4] || ''
      }
    })
  }

  getStateFromStatus(status) {
    if (status.includes('Up')) return 'running'
    if (status.includes('Exited')) return 'stopped'
    if (status.includes('Created')) return 'created'
    return 'unknown'
  }
}

export { CockpitService }