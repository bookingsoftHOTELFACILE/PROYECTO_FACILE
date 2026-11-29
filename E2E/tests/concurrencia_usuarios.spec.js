import { test, expect } from '@playwright/test';

test.describe('Semana 7 — Capa E2E: Concurrencia entre Dos Usuarios (Ashly Echeverri)', () => {
  test('concurrencia: administrador cancela reserva en PMS y huesped verifica actualizacion a Cancelada tras recargar', async ({ browser, baseURL }) => {
    const urlBase = baseURL || 'http://localhost:3000';
    const estadoCompartido = {
      reserva1: 'Confirmada'
    };

    const jwtAdmin = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJib29raW5nc29mdF9hZG1pbiIsIm5vbWJyZSI6IkFkbWluaXN0cmFkb3IgQm9va2luZ1NvZnQiLCJyb2wiOiJBZG1pbmlzdHJhZG9yIn0=.fake_signature';

    const registrarRutasMock = async (context) => {
      await context.route('**/health', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'ok' })
        });
      });

      await context.route('**/api/auth/login', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            access_token: jwtAdmin,
            token_type: 'bearer',
            usuario: {
              usuario: 'bookingsoft_admin',
              nombre: 'Administrador BookingSoft',
              rol: 'Administrador'
            }
          })
        });
      });

      await context.route('**/api/user/login', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            access_token: 'fake-jwt-token-guest',
            token_type: 'bearer',
            usuario: {
              id_huesped: 1,
              nombre: 'John Doe',
              correo: 'john.doe@example.com',
              documento: '12345678',
              lealtad: 'Silver',
              estado: 'Activo'
            }
          })
        });
      });

      await context.route('**/api/habitaciones*', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([
            {
              id_habitacion: 1,
              numero: '101A',
              tipo: 'Habitaciones',
              precio_base: 150000,
              estado: 'Disponible',
              capacidad: 2,
              comodidades: []
            }
          ])
        });
      });

      await context.route('**/api/huespedes*', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([
            {
              id_huesped: 1,
              nombre: 'John Doe',
              correo: 'john.doe@example.com',
              documento: '12345678',
              lealtad: 'Silver',
              estado: 'Activo'
            }
          ])
        });
      });

      await context.route('**/api/centro-negocios/**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([])
        });
      });

      await context.route('**/api/empleados*', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([])
        });
      });

      await context.route('**/api/reservas/**', async (route) => {
        if (route.request().method() === 'DELETE') {
          estadoCompartido.reserva1 = 'Cancelada';
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              message: '✓ Reserva cancelada exitosamente.',
              id_reserva: 1,
              estado: 'Cancelada'
            })
          });
        } else {
          await route.continue();
        }
      });

      await context.route('**/api/reservas', async (route) => {
        if (route.request().method() === 'GET') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([
              {
                id: 1,
                id_reserva: 1,
                id_huesped: 1,
                huesped_nombre: 'John Doe',
                huesped_documento: '12345678',
                id_habitacion: 1,
                habitacion_numero: '101A',
                habitacion_tipo: 'Habitaciones',
                fecha_entrada: '2026-12-01',
                fecha_salida: '2026-12-05',
                estado: estadoCompartido.reserva1,
                total: 600000,
                creado_por: 'Sistema'
              }
            ])
          });
        } else {
          await route.continue();
        }
      });
    };

    const adminContext = await browser.newContext({ baseURL: urlBase });
    const guestContext = await browser.newContext({ baseURL: urlBase });

    await registrarRutasMock(adminContext);
    await registrarRutasMock(guestContext);

    const adminPage = await adminContext.newPage();
    const guestPage = await guestContext.newPage();

    adminPage.on('dialog', async (dialog) => {
      await dialog.accept();
    });

    await adminPage.goto('/');
    await adminPage.getByRole('button', { name: /Acceso Personal Autorizado/i }).click();
    await adminPage.getByLabel('Usuario').fill('bookingsoft_admin');
    await adminPage.getByLabel('Contraseña').fill('Admin2026!');
    await adminPage.getByRole('button', { name: 'Entrar al Sistema' }).click();
    await adminPage.getByRole('button', { name: /Reservas/i }).click();

    await guestPage.goto('/');
    await guestPage.getByRole('button', { name: /Inicia sesión o regístrate como Huésped/i }).click();
    await guestPage.getByLabel('Número de Documento o Correo Electrónico').fill('john.doe@example.com');
    await guestPage.getByLabel('Contraseña').fill('john123');
    await guestPage.getByRole('button', { name: 'Iniciar Sesión y Continuar' }).click();

    await guestPage.getByRole('button', { name: /John/i }).click();
    await guestPage.getByRole('button', { name: /Mis Reservas \/ Viajes/i }).click();

    await expect(guestPage.getByText('Apartamento 101A — Habitaciones')).toBeVisible();
    await expect(guestPage.getByText('Confirmada', { exact: true })).toBeVisible();

    await adminPage.getByRole('button', { name: 'Cancelar' }).first().click();
    await expect(adminPage.getByText(/Reserva cancelada exitosamente/i)).toBeVisible();

    await guestPage.reload();

    if (!await guestPage.getByText('Viajes y Reservas de Apartamento').isVisible()) {
      await guestPage.getByRole('button', { name: /John/i }).click();
      await guestPage.getByRole('button', { name: /Mis Reservas \/ Viajes/i }).click();
    }

    await expect(guestPage.getByText('Apartamento 101A — Habitaciones')).toBeVisible();
    await expect(guestPage.getByText('Cancelada', { exact: true })).toBeVisible();

    await adminContext.close();
    await guestContext.close();
  });
});
