import { Body, Controller, Get, Header, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { User } from '../users/user.entity';
import { AuthService } from './auth.service';
import { Public } from './admin-jwt.guard';
import { LoginDto } from './login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  login(@Body() input: LoginDto) {
    return this.auth.login(input);
  }

  @Get('session')
  @UseGuards(AuthGuard('jwt'))
  @Header('Cache-Control', 'no-store')
  session(@Req() request: { user: User }) {
    return this.auth.getSession(request.user);
  }
}
