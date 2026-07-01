// TAILSCALE_ALLOWED_HOST_WRAPPER
import { defineConfig, mergeConfig } from 'vite'
import originalConfig from './vite.config.original'

const tailnetConfig = {
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    allowedHosts: [
      'rutra.tail2e6ad4.ts.net'
    ]
  },
  preview: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    allowedHosts: [
      'rutra.tail2e6ad4.ts.net'
    ]
  }
}

export default defineConfig((env) => {
  const base = typeof originalConfig === 'function'
    ? originalConfig(env)
    : originalConfig

  return mergeConfig(base || {}, tailnetConfig)
})
