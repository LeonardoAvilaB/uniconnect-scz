import {
  BadGatewayException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Universidad } from '../interfaces/estudiante-unificado.interface';

@Injectable()
export class HttpUniversidadClient {
  private readonly timeoutMs: number;
  private readonly apiKeys: Record<Universidad, string>;

  constructor(config: ConfigService) {
    this.timeoutMs = Number(config.get('HTTP_TIMEOUT_MS') ?? 5000);
    this.apiKeys = {
      UDI: config.getOrThrow<string>('UDI_API_KEY'),
      UPDS: config.getOrThrow<string>('UPDS_API_KEY'),
      UPSA: config.getOrThrow<string>('UPSA_API_KEY'),
    };
  }

  async get<T>(universidad: Universidad, url: string): Promise<T | null> {
    let respuesta: Response;
    try {
      respuesta = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'x-api-key': this.apiKeys[universidad],
        },
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch {
      throw new ServiceUnavailableException(
        `La API de ${universidad} no está disponible`,
      );
    }

    if (respuesta.status === 404) {
      return null;
    }

    if (respuesta.status === 401) {
      throw new BadGatewayException(
        `La API de ${universidad} rechazó la API Key del centralizador`,
      );
    }

    if (!respuesta.ok) {
      throw new BadGatewayException(
        `La API de ${universidad} respondió con estado ${respuesta.status}`,
      );
    }

    const texto = await respuesta.text();
    if (!texto) {
      return null;
    }

    return JSON.parse(texto) as T;
  }
}
