import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import type { UsuarioAutenticado } from '../identidad/interfaces/usuario-autenticado.interface';
import { AuditoriaService } from './auditoria.service';

@Injectable()
export class AuditoriaMiddleware implements NestMiddleware {
  constructor(private readonly auditoriaService: AuditoriaService) {}

  use(request: Request, response: Response, next: NextFunction) {
    const inicio = Date.now();

    response.on('finish', () => {
      const usuario = (request as Request & { user?: UsuarioAutenticado }).user;

      void this.auditoriaService.registrar({
        usuarioId: usuario?.sub ?? null,
        email: usuario?.email ?? this.emailDeLogin(request),
        rol: usuario?.rol ?? null,
        metodo: request.method,
        ruta: request.originalUrl.slice(0, 500),
        statusCode: response.statusCode,
        duracionMs: Date.now() - inicio,
        ip: request.ip ?? null,
      });
    });

    next();
  }

  private emailDeLogin(request: Request): string | null {
    const body: unknown = request.body;
    if (
      request.originalUrl.startsWith('/api/auth/login') &&
      typeof body === 'object' &&
      body !== null &&
      'email' in body &&
      typeof body.email === 'string'
    ) {
      return body.email.trim().toLowerCase().slice(0, 150);
    }
    return null;
  }
}
