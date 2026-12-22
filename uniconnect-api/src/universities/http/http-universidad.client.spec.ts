import {
  BadGatewayException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { HttpUniversidadClient } from './http-universidad.client';

const config = {
  get: () => '50',
  getOrThrow: (clave: string) => `clave-${clave}`,
} as unknown as ConfigService;

function respuesta(status: number, cuerpo: unknown = ''): Response {
  return new Response(
    typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
    { status },
  );
}

describe('HttpUniversidadClient: llamadas a cada universidad con su API Key', () => {
  const fetchOriginal = global.fetch;
  afterEach(() => {
    global.fetch = fetchOriginal;
  });

  it('envía la API Key de la universidad en la cabecera x-api-key', async () => {
    const fetchSimulado = jest
      .fn()
      .mockResolvedValue(respuesta(200, [{ id: 1 }]));
    global.fetch = fetchSimulado;

    const datos = await new HttpUniversidadClient(config).get(
      'UPDS',
      'http://upds/api/students',
    );

    expect(datos).toEqual([{ id: 1 }]);
    const [, opciones] = fetchSimulado.mock.calls[0] as [string, RequestInit];
    expect((opciones.headers as Record<string, string>)['x-api-key']).toBe(
      'clave-UPDS_API_KEY',
    );
  });

  it('404 de la universidad significa "no existe" y devuelve null', async () => {
    global.fetch = jest.fn().mockResolvedValue(respuesta(404));
    await expect(
      new HttpUniversidadClient(config).get('UDI', 'http://udi'),
    ).resolves.toBeNull();
  });

  it('401 de la universidad (API Key rechazada) se convierte en 502', async () => {
    global.fetch = jest.fn().mockResolvedValue(respuesta(401));
    await expect(
      new HttpUniversidadClient(config).get('UDI', 'http://udi'),
    ).rejects.toBeInstanceOf(BadGatewayException);
  });

  it('si la universidad no responde, lanza 503', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('fetch failed'));
    await expect(
      new HttpUniversidadClient(config).get('UPSA', 'http://upsa'),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('corta la espera cuando la universidad supera el tiempo límite', async () => {
    global.fetch = jest.fn(
      (_url: string, opciones?: RequestInit) =>
        new Promise<Response>((_resolver, rechazar) => {
          opciones?.signal?.addEventListener('abort', () =>
            rechazar(new Error('timeout')),
          );
        }),
    ) as unknown as typeof fetch;

    const inicio = Date.now();
    await expect(
      new HttpUniversidadClient(config).get('UPSA', 'http://upsa'),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(Date.now() - inicio).toBeLessThan(1000);
  });
});
