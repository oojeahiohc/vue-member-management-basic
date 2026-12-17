import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// 생성한 Application을 index.html의 id="app"인 요소에 연결
createApp(App).use(createPinia()).use(router).mount('#app')