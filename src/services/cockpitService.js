class CockpitService {
  constructor() {
    this.cockpit = null
    this.init()
  }

  init() {
    // Cockpit.js kontrolü
    if (typeof window !== 'undefined' && window.cockpit) {
      this.cockpit = window.cockpit
    } else {
      this.loadCockpitScript()
    }
  }

  loadCockpitScript() {
    // Cockpit.js yükleme denemesi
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
      // Sessizce devam et
    }
  }

  async executeCommand(command, args = []) {
    return new Promise((resolve, reject) => {
      if (!this.cockpit) {
        reject(new Error('Cockpit.js not available. This app requires Cockpit environment.'))
        return
      }

      try {
        const proc = this.cockpit.spawn([command, ...args], {
          err: 'message'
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
          resolve(output)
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
      
      return this.parseContainers(output)
    } catch (error) {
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

  async inspectContainer(containerId) {
    try {
      const output = await this.executeCommand('docker', ['inspect', containerId])
      return JSON.stringify(JSON.parse(output), null, 2)
    } catch (error) {
      throw new Error(`Container inspect başarısız: ${error.message}`)
    }
  }

  async getContainerDetails(containerId) {
    try {
      const output = await this.executeCommand('docker', ['inspect', containerId])
      const inspectData = JSON.parse(output)[0]
      
      // Network bilgilerini al
      const networks = inspectData.NetworkSettings?.Networks || {}
      const networkName = Object.keys(networks)[0] || 'bridge'
      const networkInfo = networks[networkName] || {}

      // Volume bilgilerini al
      const mounts = inspectData.Mounts || []
      const volumes = mounts.map(mount => ({
        source: mount.Source,
        destination: mount.Destination,
        type: mount.Type,
        mode: mount.Mode
      }))

      return {
        id: inspectData.Id,
        name: inspectData.Name?.replace('/', ''),
        image: inspectData.Config?.Image,
        imageId: inspectData.Image,
        created: new Date(inspectData.Created).toLocaleString('tr-TR'),
        state: inspectData.State?.Status,
        running: inspectData.State?.Running,
        startedAt: inspectData.State?.StartedAt ? new Date(inspectData.State.StartedAt).toLocaleString('tr-TR') : null,
        finishedAt: inspectData.State?.FinishedAt ? new Date(inspectData.State.FinishedAt).toLocaleString('tr-TR') : null,
        restartPolicy: inspectData.HostConfig?.RestartPolicy?.Name || 'no',
        ipAddress: networkInfo.IPAddress || '',
        ipPrefixLen: networkInfo.IPPrefixLen || '',
        gateway: networkInfo.Gateway || '',
        macAddress: networkInfo.MacAddress || '',
        volumes: volumes,
        memoryLimit: inspectData.HostConfig?.Memory || 0,
        cpuShares: inspectData.HostConfig?.CpuShares || 0,
        rawInspect: JSON.stringify(inspectData, null, 2)
      }
    } catch (error) {
      throw new Error(`Container detayları alınamadı: ${error.message}`)
    }
  }

  async getContainerLogs(containerId, lines = 100) {
    try {
      const output = await this.executeCommand('docker', ['logs', '--tail', lines.toString(), '--timestamps', containerId])
      return output
    } catch (error) {
      throw new Error(`Container logları alınamadı: ${error.message}`)
    }
  }

  async followContainerLogs(containerId, callback) {
    try {
      if (!this.cockpit) {
        throw new Error('Cockpit.js not available')
      }

      const proc = this.cockpit.spawn(['docker', 'logs', '-f', '--timestamps', containerId], {
        err: 'message'
      })

      proc.stream((data) => {
        callback(data)
      })

      proc.fail(() => {
        // Sessizce devam et
      })

      return proc // Return process to allow stopping
    } catch (error) {
      throw new Error(`Log takibi başlatılamadı: ${error.message}`)
    }
  }

  async updateResourceLimits(containerId, memory, cpuShares) {
    try {
      const args = ['update']
      
      if (memory) {
        args.push('--memory', memory)
      }
      
      if (cpuShares) {
        args.push('--cpu-shares', cpuShares.toString())
      }
      
      args.push(containerId)
      
      await this.executeCommand('docker', args)
      return true
    } catch (error) {
      throw new Error(`Resource limitleri güncellenemedi: ${error.message}`)
    }
  }

  async inspectImage(imageId) {
    try {
      const output = await this.executeCommand('docker', ['inspect', imageId])
      return JSON.stringify(JSON.parse(output), null, 2)
    } catch (error) {
      throw new Error(`Image inspect başarısız: ${error.message}`)
    }
  }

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

  async removeContainer(containerId) {
    try {
      await this.executeCommand('docker', ['rm', '-f', containerId])
      return true
    } catch (error) {
      throw new Error(`Container silme başarısız: ${error.message}`)
    }
  }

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

  parseContainers(output) {
    const lines = output.split('\n').filter(line => line.trim())
    
    if (lines.length === 0) return []

    const containers = lines.map((line, index) => {
      const parts = line.split('\t')
      
      const container = {
        id: parts[0] || '',
        name: parts[1] || `container-${index}`,
        image: parts[2] || 'unknown',
        command: parts[3] || '',
        status: parts[4] || '',
        ports: parts[5] || '',
        created: parts[6] || '',
        state: this.getStateFromStatus(parts[4] || ''),
        cpu: '0%',
        memory: '0 MB',
        networks: 'bridge',
        mounts: 'No mounts',
        inspect: null,
        expanded: false
      }
      
      return container
    })
    
    return containers
  }

  parseImages(output) {
    const lines = output.split('\n').filter(line => line.trim())
    
    if (lines.length === 0) return []

    const images = lines.map((line, index) => {
      const parts = line.split('\t')
      
      const repository = parts[1] || ''
      const tag = parts[2] || 'latest'
      
      const image = {
        id: parts[0] || '',
        name: repository === '<none>' ? '<none>:<none>' : `${repository}:${tag}`,
        repository,
        tags: tag,
        created: parts[3] || '',
        size: parts[4] || '',
        architecture: 'amd64',
        author: '',
        entrypoint: '',
        command: '',
        inspect: null,
        expanded: false
      }
      
      return image
    })
    
    return images
  }

  getStateFromStatus(status) {
    if (status.includes('Up')) return 'running'
    if (status.includes('Exited')) return 'stopped'
    if (status.includes('Created')) return 'created'
    return 'unknown'
  }
}

export { CockpitService }