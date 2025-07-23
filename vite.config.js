/**
 * Sidekick uses Vite as a bundler in order to support module federation,
 * a powerful feature that enables Sidekick to load Kicks from external
 * servers.
 *
 * Read more about this config file at https://vite.dev/config/
 */
import {defineConfig} from 'vite'
import federation from '@originjs/vite-plugin-federation'
import react from '@vitejs/plugin-react'

/**
 * This file exports a configuration object which will require the
 * `build` and `plugins` properties, in order to configure Vite to
 * properly build the Kick for Sidekick.
 */
export default defineConfig({
    // Here we will configure Vite to expect the latest version of EcmaScript (JavaScript)
    build: {
        target: 'esnext',
        rollupOptions: {
            input: {}
        }
    },
    /**
     * Here we will tell Vite that we are using React by loading the `react()` plugin,
     * we will also leverage the `federation()` plugin to expose our code to Sidekick.
     * This configuration will tell Vite to find our `/src/index.js` file and expose it
     * as `kicks.js` when loaded by Sidekick.
     *
     * This configuration also states that the `react` and `react-dom` modules should be
     * shared by the host application (Sidekick), such that they do not need to be part
     * of the Kick's own bundle.
     */
    plugins: [
        react(),
        federation({
            name: 'kicks',
            filename: 'kicks.js',
            exposes: {
                './Kicks': './src/index.jsx',
            },
            shared: ['react', 'react-dom']
        })
    ],
})
