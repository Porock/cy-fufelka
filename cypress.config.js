const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://fufelka.ru',
    viewportWidth: 1280,
    viewportHeight: 720,
    screenshotOnRunFailure: true,
    screenshotsFolder: 'cypress/screenshots',
    videosFolder: 'cypress/videos',
    video: true,
    supportFile: false,
    setupNodeEvents(on, config) {
      return config
    }
  }
})