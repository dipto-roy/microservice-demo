import {
  Injectable,
  Inject,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';
import { USER_SERVICE } from '../rabbitmq/rabbitmq.module';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @Inject(USER_SERVICE) private readonly userClient: ClientProxy,
  ) {}

  async getAllUsers() {
    try {
      const users = await firstValueFrom(
        this.userClient.send({ cmd: 'get_all_users' }, {}).pipe(timeout(10000)),
      );

      this.logger.log(`Retrieved ${users.length} users`);

      // Remove password from response
      return users.map((user: any) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      }));
    } catch (error) {
      this.logger.error(`Failed to fetch users: ${error.message}`);
      throw new InternalServerErrorException('Failed to fetch users');
    }
  }
}
