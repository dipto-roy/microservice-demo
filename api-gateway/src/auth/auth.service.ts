import {
  Injectable,
  Inject,
  UnauthorizedException,
  ConflictException,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { firstValueFrom, timeout } from 'rxjs';
import { USER_SERVICE } from '../rabbitmq/rabbitmq.module';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @Inject(USER_SERVICE) private readonly userClient: ClientProxy,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    try {
      // Check if user exists
      const existingUser = await firstValueFrom(
        this.userClient
          .send({ cmd: 'find_user_by_email' }, registerDto.email)
          .pipe(timeout(10000)),
      );

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      // User not found, proceed with registration
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    try {
      // Create user via user service
      const user = await firstValueFrom(
        this.userClient
          .send(
            { cmd: 'create_user' },
            {
              name: registerDto.name,
              email: registerDto.email,
              password: hashedPassword,
            },
          )
          .pipe(timeout(10000)),
      );

      this.logger.log(`User registered successfully: ${user.email}`);

      // Generate JWT token
      const token = this.generateToken(user);

      return {
        message: 'User registered successfully',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
        accessToken: token,
      };
    } catch (error) {
      this.logger.error(`Registration failed: ${error.message}`);
      throw new InternalServerErrorException('Failed to register user');
    }
  }

  async login(loginDto: LoginDto) {
    try {
      // Find user by email
      const user = await firstValueFrom(
        this.userClient
          .send({ cmd: 'find_user_by_email' }, loginDto.email)
          .pipe(timeout(10000)),
      );

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(
        loginDto.password,
        user.password,
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      this.logger.log(`User logged in successfully: ${user.email}`);

      // Generate JWT token
      const token = this.generateToken(user);

      return {
        message: 'Login successful',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
        accessToken: token,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`Login failed: ${error.message}`);
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  private generateToken(user: { id: string; email: string }): string {
    const payload = { sub: user.id, email: user.email };
    return this.jwtService.sign(payload);
  }
}
