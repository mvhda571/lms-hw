import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserRole } from '../users/user.entity.js';

export interface AuthenticatedUser {
  id: number;
  email: string;
  role: UserRole;
}

interface JwtPayload {
  sub: number;
  email: string;
  role: UserRole;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        process.env.JWT_SECRET ?? 'development-only-change-this-secret',
    });
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    if (
      !Number.isInteger(payload.sub) ||
      typeof payload.email !== 'string' ||
      !Object.values(UserRole).includes(payload.role)
    ) {
      throw new UnauthorizedException('Invalid access token.');
    }

    return { id: payload.sub, email: payload.email, role: payload.role };
  }
}
