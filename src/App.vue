<template>
  <div id="app" class="pf-v5-c-page">
    <Header @refresh="handleRefresh" />
    <main class="pf-v5-c-page__main">
      <ContainerManager ref="containerManager" />
    </main>
  </div>
</template>

<script>
import Header from './components/Header.vue'
import ContainerManager from './views/ContainerManager.vue'

export default {
  name: 'App',
  components: {
    Header,
    ContainerManager
  },
  methods: {
    handleRefresh() {
      console.log('Global refresh triggered')
      if (this.$refs.containerManager) {
        this.$refs.containerManager.loadAll()
      }
    }
  }
}
</script>

<style>
/* Reset */
* {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  font-family: var(--pf-v5-global--FontFamily--text);
  background-color: var(--pf-v5-global--BackgroundColor--100);
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* PatternFly overrides for better appearance */
.pf-v5-c-page__main {
  flex: 1;
  background-color: var(--pf-v5-global--BackgroundColor--200);
}

/* Custom styles for container manager */
.container-manager {
  padding: 1.5rem;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .container-manager {
    padding: 1rem;
  }
}

/* Card hover effects */
.pf-v5-c-card {
  transition: all 0.2s ease;
}

.pf-v5-c-card:hover {
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

/* Better scrolling for tables */
.pf-v5-c-table-scrollable {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

/* Loading spinner improvements */
.pf-v5-c-spinner {
  --pf-v5-c-spinner--Color: var(--pf-v5-global--primary-color--100);
}

/* Improved alert animations */
.pf-v5-c-alert {
  animation: fadeInSlide 0.3s ease-out;
}

@keyframes fadeInSlide {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Better focus states */
.pf-v5-c-button:focus {
  outline: 2px solid var(--pf-v5-global--primary-color--100);
  outline-offset: 2px;
}

/* Improved disabled state */
.pf-v5-c-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Better code blocks */
.pf-v5-c-code-block__code {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 0.875rem;
  line-height: 1.4;
}

/* Improved empty states */
.pf-v5-c-empty-state__icon {
  color: var(--pf-v5-global--Color--200);
  font-size: 4rem;
  margin-bottom: 1rem;
}

/* Better responsive behavior */
@media (max-width: 576px) {
  .pf-v5-c-card {
    margin: 0.5rem;
  }
  
  .pf-v5-c-button {
    font-size: 0.875rem;
    padding: 0.5rem 1rem;
  }
}
</style>