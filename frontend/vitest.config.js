import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// Vue 파일과 테스트용 DOM을 준비한다.
export default defineConfig({
    plugins: [vue()],
    test: { environment: 'jsdom', restoreMocks: true }
})