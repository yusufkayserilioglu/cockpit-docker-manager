const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  
  // Cockpit için temel ayarlar
  publicPath: './',
  outputDir: 'dist',
  
  devServer: {
    port: 9091,
    host: '0.0.0.0'
  },
  
  configureWebpack: {
    // Cockpit API'sine erişim için
    externals: {
      'cockpit': 'cockpit'
    }
  }
})