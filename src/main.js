import { createApp } from 'vue'
import App from './App.vue'
import i18nPlugin from './i18n/index.js'

// PatternFly CSS
import '@patternfly/patternfly/patternfly.css'
import '@patternfly/patternfly/patternfly-addons.css'

// PatternFly utilities
import '@patternfly/patternfly/utilities/Accessibility/accessibility.css'
import '@patternfly/patternfly/utilities/BackgroundColor/BackgroundColor.css'
import '@patternfly/patternfly/utilities/Display/display.css'
import '@patternfly/patternfly/utilities/Flex/flex.css'
import '@patternfly/patternfly/utilities/Spacing/spacing.css'

// Create Vue app
const app = createApp(App)

// Use i18n plugin
app.use(i18nPlugin)

// Mount app
app.mount('#app')