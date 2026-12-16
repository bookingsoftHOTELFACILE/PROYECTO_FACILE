import { defineConfig, devices } from '@playwright/test';

// Puerto del frontend. Por defecto 3000 (Vite) o configurable con FRONT_PORT
const port = Number(process.env.FRONT_PORT ?? 3000);
const baseURL = process.env.BASE_URL ?? `http://localhost:${port}`;

export default defineConfig({
  testDir: '.',
  outputDir: 'test-results',
  timeout: 60 * 1000,
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL,
    // Semana 7 — Configuración de Trazas y Artefactos en Fallo:
    // Ante cualquier fallo conserva el video (.webm), la captura exacta (.png)
    // y el archivo interactivo de trazas (trace.zip) para diagnóstico post-mortem.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    launchOptions: {
      slowMo: process.env.SLOWMO ? Number(process.env.SLOWMO) : (process.env.CI ? 0 : 300),
    },
  },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  retries: process.env.CI ? 1 : 0,
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
  webServer: {
    command: `node node_modules/vite/bin/vite.js --port ${port} --strictPort`,
    cwd: '../frontend',
    url: baseURL,
    reuseExistingServer: !process.env.CI || Boolean(process.env.BASE_URL),
  },
});
