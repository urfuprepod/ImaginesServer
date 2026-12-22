import { ExecutionContext, ForbiddenException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import type { User } from '../users/user.entity';

const adminRead = 'adminRead';
export const AdminRead = () => SetMetadata(adminRead, true);
const publicRoute = 'publicRoute';
export const Public = () => SetMetadata(publicRoute, true);

@Injectable()
export class AdminJwtGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<{ method: string; user?: User }>();
    if (
      (request.method === 'GET' && !this.reflector.get<boolean>(adminRead, context.getHandler())) ||
      this.reflector.getAllAndOverride<boolean>(publicRoute, [
        context.getHandler(),
        context.getClass(),
      ])
    ) {
      return true;
    }

    await super.canActivate(context);
    if (!request.user?.isAdmin) {
      throw new ForbiddenException();
    }
    return true;
  }
}
