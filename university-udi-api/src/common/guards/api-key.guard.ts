import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';

type RequestConHeaders = {
  headers: Record<string, string | string[] | undefined>;
};

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly apiKey: Buffer;

  constructor(config: ConfigService) {
    this.apiKey = Buffer.from(config.getOrThrow<string>('API_KEY'));
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestConHeaders>();
    const recibida = request.headers['x-api-key'];

    if (typeof recibida !== 'string' || !this.coincide(recibida)) {
      throw new UnauthorizedException('API Key inválida o ausente');
    }
    return true;
  }

  private coincide(valor: string): boolean {
    const recibida = Buffer.from(valor);
    return (
      recibida.length === this.apiKey.length &&
      timingSafeEqual(recibida, this.apiKey)
    );
  }
}
