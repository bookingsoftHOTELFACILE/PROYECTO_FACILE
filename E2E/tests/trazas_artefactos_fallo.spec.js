/**
 * E2E/tests/trazas_artefactos_fallo.spec.js
 *
 * Semana 7 — Playwright a Fondo: Configuración de Trazas y Artefactos en Fallo
 * Integrante: Maicol Mayor (@maicolmayor23-code) — Capa E2E
 * Rama: test/e2e-traces-artifacts
 *
 * Valida que la configuración activa de Playwright garantice evidencia forense
 * completa ante cualquier fallo en local o CI sin degradar las ejecuciones exitosas:
 *   1. Video de la ejecución: `video: 'retain-on-failure'`
 *   2. Captura exacta del error: `screenshot: 'only-on-failure'`
 *   3. Archivo de trazas interactivo: `trace: 'retain-on-failure'`
 */
import { test, expect } from '@playwright/test';
import playwrightConfig from '../playwright.config.js';

test.describe('Semana 7 — Configuración de Trazas y Artefactos en Fallo', () => {
  test('debe mantener activas las politicas retain-on-failure para video y trace, y only-on-failure para screenshot', async ({ page }, testInfo) => {
    // 1. ARRANGE: Leer tanto el contrato estático de playwright.config.js como el proyecto activo en runtime
    const useGlobal = playwrightConfig.use ?? {};
    const useProyectoActivo = testInfo.project.use ?? {};

    // 2. ACT: Navegar al portal para verificar que el contexto instrumentado con video/traza renderiza sin errores
    const erroresPagina = [];
    page.on('pageerror', (err) => erroresPagina.push(err.message));
    await page.goto('/');

    // 3. ASSERT: Verificar las tres políticas obligatorias de artefactos en fallo y salud del DOM
    expect(useGlobal.video).toBe('retain-on-failure');
    expect(useGlobal.screenshot).toBe('only-on-failure');
    expect(useGlobal.trace).toBe('retain-on-failure');

    expect(useProyectoActivo.video).toBe('retain-on-failure');
    expect(useProyectoActivo.screenshot).toBe('only-on-failure');
    expect(useProyectoActivo.trace).toBe('retain-on-failure');
    expect(playwrightConfig.outputDir).toBe('test-results');

    await expect(
      page.getByRole('heading', { name: /Apartamentos amoblados para cortas y largas/i })
    ).toBeVisible();
    expect(erroresPagina).toEqual([]);
  });
});
