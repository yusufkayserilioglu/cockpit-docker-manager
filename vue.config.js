const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  devServer: {
    port: 3000,
    host: '0.0.0.0'
  },
  publicPath: process.env.NODE_ENV === 'production' ? './' : '/'
})