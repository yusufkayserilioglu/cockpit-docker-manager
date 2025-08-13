<template>
  <div class="log-viewer-container">
    <!-- Header -->
    <div class="log-header">
      <div class="log-title">
        <h3>{{ $t('containerLogs') }}</h3>
        <div class="log-stats">
          <span class="log-count">{{ logs.length }} {{ $t('entries') }}</span>
          <span class="log-size">{{ totalSizeKB }}KB</span>
        </div>
      </div>
      
      <div class="log-controls">
        <button 
          @click="scrollToBottom"
          :class="['control-btn', { active: isAutoScrolling }]"
          :title="$t('scrollToBottom')"
        >
          ⬇️ {{ $t('bottom') }}
        </button>
        <button 
          @click="clearLogs"
          class="control-btn danger"
          :title="$t('clearAllLogs')"
        >
          🗑️ {{ $t('clear') }}
        </button>
      </div>
    </div>

    <!-- Status Bar -->
    <div class="status-bar">
      <div class="status-item">
        <span class="status-dot animate-pulse"></span>
        {{ $t('liveUpdates') }}
      </div>
      <div class="status-item">
        {{ $t('position') }}: {{ scrollPosition.viewStartLine }}-{{ scrollPosition.viewEndLine }}
      </div>
      <div class="status-item">
        {{ isAutoScrolling ? $t('autoScrolling') : $t('manualMode') }}
      </div>
      <div class="status-item">
        <small>{{ $t('initialLogsInfo') }}</small>
      </div>
    </div>

    <!-- Log Content -->
    <div 
      ref="logContainer"
      class="log-content"
      @scroll="handleScroll"
      @contextmenu="handleContextMenu"
    >
      <div v-if="isLoading" class="loading-state">
        <div class="spinner"></div>
        <span>{{ $t('loadingLogs') }}</span>
      </div>
      
      <pre v-else class="log-text">
        <div 
          v-for="(log, index) in logs" 
          :key="log.id" 
          class="log-line" 
          :data-line="index + 1"
        >
          <span class="line-number">{{ index + 1 }}</span>
          <span class="log-content-text">{{ log.content }}</span>
        </div>
      </pre>
    </div>

    <!-- Context Menu -->
    <div 
      v-if="contextMenu"
      class="context-menu"
      :style="{
        left: contextMenu.x + 'px',
        top: contextMenu.y + 'px'
      }"
    >
      <div class="context-menu-item" @click="copyToClipboard">
        📋 {{ $t('copySelectedText') }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ContainerLogs',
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
  data() {
    return {
      logs: [],
      isLoading: false,
      isAutoScrolling: true,
      contextMenu: null,
      selectedText: '',
      scrollPosition: {
        isAtBottom: true,
        viewStartLine: 0,
        viewEndLine: 0,
        scrollTop: 0,
        scrollHeight: 0,
        clientHeight: 0
      },
      lastLogCount: 0,
      lineHeight: 20,
      logRefreshInterval: null,
      startTime: null,
      isFirstLoad: true
    }
  },
  computed: {
    totalSizeKB() {
      const totalBytes = this.logs.reduce((acc, log) => acc + log.content.length, 0);
      return Math.round(totalBytes / 1024);
    }
  },
  async mounted() {
    // Load initial logs
    await this.loadInitialLogs();
    
    // Start auto-refresh
    this.startAutoRefresh();
    
    // Add click outside listener
    document.addEventListener('click', this.handleClickOutside);
  },
  beforeUnmount() {
    // Cleanup
    this.stopAutoRefresh();
    document.removeEventListener('click', this.handleClickOutside);
  },
  methods: {
    // Load initial logs
    async loadInitialLogs() {
      if (!this.container?.id || !this.cockpitService) {
        return;
      }

      try {
        this.isLoading = true;
        
        // Load last 300 lines on initial load
        const initialLogs = await this.cockpitService.getContainerLogs(
          this.container.id,
          300  // Last 300 lines
        );
        
        // Save current time (for subsequent logs)
        this.startTime = await this.cockpitService.getSystemTime();
        
        if (initialLogs && typeof initialLogs === 'string') {
          // Parse each line as separate log entry
          const lines = initialLogs.split('\n').filter(line => line.trim());
          this.logs = lines.map((line, index) => ({
            id: index,
            content: line,
            timestamp: Date.now() + index
          }));
          
          this.lastLogCount = this.logs.length;
        } else {
          this.logs = [];
          this.lastLogCount = 0;
        }
        
        this.isFirstLoad = false;
        
      } catch (error) {
        this.logs = [{
          id: 0,
          content: `${this.$t('logLoadError')}: ${error.message}`,
          timestamp: Date.now()
        }];
        this.lastLogCount = 1;
      } finally {
        this.isLoading = false;
        
        // Set scroll position after initial load
        await this.$nextTick();
        this.scrollToBottom();
      }
    },

    // Analyze scroll position
    analyzeScrollPosition() {
      const container = this.$refs.logContainer;
      if (!container) return;

      const { scrollTop, scrollHeight, clientHeight } = container;
      const tolerance = 50;
      
      // Check if at bottom
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - tolerance;
      
      // Calculate visible line range
      const viewStartLine = Math.floor(scrollTop / this.lineHeight);
      const viewEndLine = Math.floor((scrollTop + clientHeight) / this.lineHeight);
      
      this.scrollPosition = {
        isAtBottom,
        viewStartLine,
        viewEndLine,
        scrollTop,
        scrollHeight,
        clientHeight
      };
    },

    // Preserve scroll position
    preserveScrollPosition() {
      const container = this.$refs.logContainer;
      if (!container) return;

      const { isAtBottom, viewStartLine } = this.scrollPosition;
      
      if (isAtBottom) {
        // If user is at bottom, scroll to bottom
        container.scrollTop = container.scrollHeight;
        this.isAutoScrolling = true;
      } else {
        // If user is somewhere above, maintain same line number
        const newScrollTop = viewStartLine * this.lineHeight;
        container.scrollTop = newScrollTop;
        this.isAutoScrolling = false;
      }
    },

    // Add new logs
    async addNewLogs() {
      if (!this.container?.id || !this.cockpitService || !this.startTime || this.isFirstLoad) {
        return;
      }

      try {
        // Save scroll position
        this.analyzeScrollPosition();
        
        // Get new logs since startTime (unlimited)
        const newLogs = await this.cockpitService.getContainerLogs(
          this.container.id,
          null,           // lines: null (no limit)
          this.startTime  // since: logs after this time
        );
        
        if (newLogs && typeof newLogs === 'string' && newLogs.trim().length > 0) {
          // Parse new log lines
          const newLines = newLogs.split('\n').filter(line => line.trim());
          
          if (newLines.length > 0) {
            const currentLogCount = this.logs.length;
            const newLogEntries = newLines.map((line, index) => ({
              id: currentLogCount + index,
              content: line,
              timestamp: Date.now() + index
            }));
            
            // Add new logs (unlimited)
            this.logs.push(...newLogEntries);
            this.lastLogCount = this.logs.length;
                        
            // Wait for DOM update and preserve position
            this.$nextTick(() => {
              this.preserveScrollPosition();
            });
          }
        }
        
      } catch (error) {
        // Continue working on error, just log it
      }
    },

    // Scroll event handler
    handleScroll() {
      this.analyzeScrollPosition();
    },

    // Context menu handler
    handleContextMenu(e) {
      e.preventDefault();
      
      const selection = window.getSelection();
      const selectedText = selection.toString();
      
      if (selectedText) {
        this.selectedText = selectedText;
        this.contextMenu = {
          x: e.clientX,
          y: e.clientY
        };
      }
    },

    // Clipboard'a kopyala
    async copyToClipboard() {
      if (this.selectedText) {
        try {
          await navigator.clipboard.writeText(this.selectedText);
        } catch (err) {
          console.error('Failed to copy:', err);
          // Fallback yöntemi
          this.fallbackCopyTextToClipboard(this.selectedText);
        }
      }
      this.closeContextMenu();
    },

    // Fallback copy method
    fallbackCopyTextToClipboard(text) {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      
      // Make invisible
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.position = "fixed";
      
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        document.execCommand('copy');
      } catch (err) {
        // Silent fail
      }
      
      document.body.removeChild(textArea);
    },

    // Close context menu
    closeContextMenu() {
      this.contextMenu = null;
      this.selectedText = '';
    },

    // Click outside handler
    handleClickOutside() {
      if (this.contextMenu) {
        this.closeContextMenu();
      }
    },

    // Manually scroll to bottom
    scrollToBottom() {
      const container = this.$refs.logContainer;
      if (container) {
        container.scrollTop = container.scrollHeight;
        this.isAutoScrolling = true;
      }
    },

    // Clear logs
    async clearLogs() {
      try {
        
        // Get new reference time (for subsequent logs)
        this.startTime = await this.cockpitService.getSystemTime();
        
        // Clear logs
        this.logs = [];
        this.lastLogCount = 0;
        this.scrollPosition = { 
          isAtBottom: true, 
          viewStartLine: 0, 
          viewEndLine: 0,
          scrollTop: 0,
          scrollHeight: 0,
          clientHeight: 0
        };
        
        // Reset scroll
        const container = this.$refs.logContainer;
        if (container) {
          container.scrollTop = 0;
        }
                
      } catch (error) {
        // Silent error
      }
    },

    // Start auto-refresh
    startAutoRefresh() {
      this.logRefreshInterval = setInterval(() => {
        this.addNewLogs();
      }, 2000); // Check for new logs every 2 seconds
    },

    // Stop auto-refresh
    stopAutoRefresh() {
      if (this.logRefreshInterval) {
        clearInterval(this.logRefreshInterval);
        this.logRefreshInterval = null;
      }
    }
  }
}
</script>

<style>
/* Dark Theme Log Viewer - Container Logs için */

/* Dark Theme Container ve Headers */
.pf-theme-dark .log-viewer-container {
  background: var(--app-surface-color, #2d2d2d);
  border-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .log-header {
  background: rgba(255, 255, 255, 0.05);
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .log-title h3 {
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .log-stats {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .log-count,
.pf-theme-dark .log-size {
  background: rgb(13, 19, 10);
  color: var(--app-text-color, #f0f0f0);
}

/* Dark Theme Controls */
.pf-theme-dark .control-btn {
  background: var(--app-surface-color, #2d2d2d);
  border-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-color, #f0f0f0);
}

.pf-theme-dark .control-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: #666;
}

.pf-theme-dark .control-btn.active {
  background: #0ea5e9;
  border-color: #0ea5e9;
  color: white;
}

.pf-theme-dark .control-btn.danger:hover {
  background: rgba(239, 68, 68, 0.2);
  border-color: #ef4444;
  color: #f87171;
}

/* Dark Theme Status Bar */
.pf-theme-dark .status-bar {
  background: rgba(255, 255, 255, 0.03);
  border-bottom-color: var(--app-border-color, #4a4a4a);
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .status-dot {
  background: #10b981;
}

/* Dark Theme Log Content - Terminal style */
.pf-theme-dark .log-content {
  background: #0f172a;
  color: #e2e8f0;
}

.pf-theme-dark .log-content::-webkit-scrollbar-track {
  background: #1e293b;
}

.pf-theme-dark .log-content::-webkit-scrollbar-thumb {
  background: #475569;
}

.pf-theme-dark .log-content::-webkit-scrollbar-thumb:hover {
  background: #64748b;
}

.pf-theme-dark .loading-state {
  color: var(--app-text-secondary, #b0b0b0);
}

.pf-theme-dark .spinner {
  border-color: #475569;
  border-top-color: #0ea5e9;
}

.pf-theme-dark .log-line {
  border-bottom-color: #1e293b;
}

.pf-theme-dark .log-line:hover {
  background: #1e293b;
}

.pf-theme-dark .line-number {
  color: #64748b;
}

.pf-theme-dark .log-content-text::selection {
  background: #0ea5e9;
  color: white;
}

/* Dark Theme Context Menu */
.pf-theme-dark .context-menu {
  background: var(--app-surface-color, #2d2d2d);
  border-color: var(--app-border-color, #4a4a4a);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}

.pf-theme-dark .context-menu-item {
  color: var(--app-text-color, #f0f0f0);
  border-bottom-color: var(--app-border-color, #4a4a4a);
}

.pf-theme-dark .context-menu-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--app-text-color, #f0f0f0);
}

/* Light theme container wrapper */
.log-viewer-container {
  transition: all 0.2s ease-in-out;
}

.pf-theme-dark .log-viewer-container {
  box-shadow: var(--app-shadow, 0 4px 12px rgba(0, 0, 0, 0.3));
}
</style>

<style scoped>
.log-viewer-container {
  display: flex;
  flex-direction: column;
  height: 600px;
  border: 1px solid #e1e5e9;
  border-radius: 8px;
  background: white;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  overflow: hidden;
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #e1e5e9;
}

.log-title {
  display: flex;
  align-items: center;
  gap: 16px;
}

.log-title h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #2d3748;
}

.log-stats {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #718096;
}

.log-count, .log-size {
  padding: 2px 8px;
  background: #16253a;
  border-radius: 12px;
}

.log-controls {
  display: flex;
  gap: 8px;
}

.control-btn {
  padding: 6px 12px;
  border: 1px solid #e1e5e9;
  border-radius: 6px;
  background: white;
  color: #4a5568;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.control-btn:hover {
  background: #f7fafc;
  border-color: #cbd5e0;
}

.control-btn.active {
  background: #3182ce;
  color: white;
  border-color: #3182ce;
}

.control-btn.danger:hover {
  background: #fed7d7;
  border-color: #fc8181;
  color: #c53030;
}

.status-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 8px 16px;
  background: #edf2f7;
  border-bottom: 1px solid #e1e5e9;
  font-size: 11px;
  color: #4a5568;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 8px;
  height: 8px;
  background: #48bb78;
  border-radius: 50%;
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.log-content {
  flex: 1;
  overflow-y: auto;
  background: #1a202c;
  color: #e2e8f0;
  position: relative;
}

.log-content::-webkit-scrollbar {
  width: 12px;
}

.log-content::-webkit-scrollbar-track {
  background: #2d3748;
}

.log-content::-webkit-scrollbar-thumb {
  background: #4a5568;
  border-radius: 6px;
}

.log-content::-webkit-scrollbar-thumb:hover {
  background: #718096;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
  color: #a0aec0;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid #4a5568;
  border-top: 2px solid #3182ce;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.log-text {
  margin: 0;
  padding: 0;
  font-size: 13px;
  line-height: 20px;
  white-space: pre-wrap;
  word-break: break-all;
}

.log-line {
  display: flex;
  min-height: 20px;
  padding: 0 8px;
  border-bottom: 1px solid #2d3748;
}

.log-line:hover {
  background: #2d3748;
}

.line-number {
  width: 60px;
  color: #718096;
  text-align: right;
  padding-right: 12px;
  user-select: none;
  flex-shrink: 0;
}

.log-content-text {
  flex: 1;
  user-select: text;
}

.log-content-text::selection {
  background: #3182ce;
  color: white;
}

.context-menu {
  position: fixed;
  background: white;
  border: 1px solid #e1e5e9;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  min-width: 180px;
}

.context-menu-item {
  padding: 8px 12px;
  cursor: pointer;
  font-size: 13px;
  color: #4a5568;
  border-bottom: 1px solid #f7fafc;
}

.context-menu-item:last-child {
  border-bottom: none;
}

.context-menu-item:hover {
  background: #f7fafc;
  color: #2d3748;
}

/* Mobile responsive */
@media (max-width: 768px) {
  .log-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .log-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .status-bar {
    flex-wrap: wrap;
    gap: 10px;
  }
  
  .log-controls {
    flex-wrap: wrap;
  }
  
  .control-btn {
    font-size: 11px;
    padding: 4px 8px;
  }
}
</style>