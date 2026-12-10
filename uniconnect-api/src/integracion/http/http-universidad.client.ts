import {
  BadGatewayException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class HttpUniversidadClient {
  private readonly timeoutMs: number;

  constructor(config: ConfigService) {
    this.timeoutMs = Number(config.get('HTTP_TIMEOUT_MS') ?? 5000);
  }

  async get<T>(universidad: string, url: string): Promise<T | null> {
    let respuesta: Response;
    try {
      respuesta = await fetch(url, {
        headers: { Accept: 'application/json' },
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
