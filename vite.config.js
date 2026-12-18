import {defineConfig} from 'vite'
export default defineConfig({
 build:{
  chunkSizeWarningLimit:555,
  rollupOptions:{output:{
   assetFileNames:a=>a.names?.[0]?.endsWith('.woff2')?'assets/[name][extname]':'assets/[name]-[hash][extname]',
   manualChunks:{three:['three']}
  }}
 }
})
