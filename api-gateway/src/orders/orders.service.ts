import {
  Injectable,
  Inject,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';
import { ORDER_SERVICE } from '../rabbitmq/rabbitmq.module';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @Inject(ORDER_SERVICE) private readonly orderClient: ClientProxy,
  ) {}

  async getAllOrders() {
    try {
      const orders = await firstValueFrom(
        this.orderClient
          .send({ cmd: 'get_all_orders' }, {})
          .pipe(timeout(10000)),
      );

      this.logger.log(`Retrieved ${orders.length} orders`);
      return orders;
    } catch (error) {
      this.logger.error(`Failed to fetch orders: ${error.message}`);
      throw new InternalServerErrorException('Failed to fetch orders');
    }
  }

  async createOrder(userId: string, createOrderDto: CreateOrderDto) {
    try {
      const order = await firstValueFrom(
        this.orderClient
          .send(
            { cmd: 'create_order' },
            {
              ...createOrderDto,
              userId,
            },
          )
          .pipe(timeout(10000)),
      );

      this.logger.log(`Order created successfully: ${order.id}`);
      return order;
    } catch (error) {
      this.logger.error(`Failed to create order: ${error.message}`);
      throw new InternalServerErrorException('Failed to create order');
    }
  }

  async getOrdersByUserId(userId: string) {
    try {
      const orders = await firstValueFrom(
        this.orderClient
          .send({ cmd: 'get_orders_by_user' }, userId)
          .pipe(timeout(10000)),
      );

      this.logger.log(`Retrieved ${orders.length} orders for user ${userId}`);
      return orders;
    } catch (error) {
      this.logger.error(`Failed to fetch user orders: ${error.message}`);
      throw new InternalServerErrorException('Failed to fetch user orders');
    }
  }
}
