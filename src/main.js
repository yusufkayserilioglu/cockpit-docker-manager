import { createApp } from 'vue'
import App from './App.vue'

// PatternFly CSS
import '@patternfly/patternfly/patternfly.css'
import '@patternfly/patternfly/patternfly-addons.css'

// PatternFly utilities
import '@patternfly/patternfly/utilities/Accessibility/accessibility.css'
import '@patternfly/patternfly/utilities/BackgroundColor/BackgroundColor.css'
import '@patternfly/patternfly/utilities/Display/display.css'
import '@patternfly/patternfly/utilities/Flex/flex.css'
import '@patternfly/patternfly/utilities/Spacing/spacing.css'

const app = createApp(App)
app.mount('#app')