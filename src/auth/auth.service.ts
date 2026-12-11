import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { jwtAuthorizationScheme, jwtLifetimeSeconds } from './jwt.config';
import { LoginDto } from './login.dto';
import { verifyPassword } from './password';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  getSession(user: User) {
    return { isAdmin: user.isAdmin };
  }

  async login(input: LoginDto) {
    const user = await this.users.findOne({
      where: { name: input.name.trim() },
      select: { id: true, passwordHash: true },
    });
    const validPassword = await verifyPassword(input.password, user?.passwordHash);
    if (!user || !validPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      accessToken: await this.jwt.signAsync({ sub: user.id }),
      tokenType: jwtAuthorizationScheme,
      expiresIn: jwtLifetimeSeconds,
    };
  }
}
