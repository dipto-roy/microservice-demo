import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';

@Controller()
export class UserController {
  private readonly logger = new Logger(UserController.name);

  constructor(private readonly userService: UserService) {}

  @MessagePattern({ cmd: 'create_user' })
  async createUser(@Payload() createUserDto: CreateUserDto) {
    this.logger.log(`Creating user: ${createUserDto.email}`);
    return this.userService.create(createUserDto);
  }

  @MessagePattern({ cmd: 'find_user_by_email' })
  async findUserByEmail(@Payload() email: string) {
    this.logger.log(`Finding user by email: ${email}`);
    return this.userService.findByEmail(email);
  }

  @MessagePattern({ cmd: 'get_all_users' })
  async getAllUsers() {
    this.logger.log('Fetching all users');
    return this.userService.findAll();
  }

  @MessagePattern({ cmd: 'find_user_by_id' })
  async findUserById(@Payload() id: string) {
    this.logger.log(`Finding user by id: ${id}`);
    return this.userService.findById(id);
  }
}
