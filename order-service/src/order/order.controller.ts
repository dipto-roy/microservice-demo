import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller()
export class OrderController {
  private readonly logger = new Logger(OrderController.name);

  constructor(private readonly orderService: OrderService) {}

  @MessagePattern({ cmd: 'create_order' })
  async createOrder(@Payload() createOrderDto: CreateOrderDto) {
    this.logger.log(`Creating order for user: ${createOrderDto.userId}`);
    return this.orderService.create(createOrderDto);
  }

  @MessagePattern({ cmd: 'get_orders_by_user' })
  async getOrdersByUserId(@Payload() userId: string) {
    this.logger.log(`Fetching orders for user: ${userId}`);
    return this.orderService.findByUserId(userId);
  }

  @MessagePattern({ cmd: 'get_all_orders' })
  async getAllOrders() {
    this.logger.log('Fetching all orders');
    return this.orderService.findAll();
  }

  @MessagePattern({ cmd: 'get_order_by_id' })
  async getOrderById(@Payload() id: string) {
    this.logger.log(`Fetching order: ${id}`);
    return this.orderService.findById(id);
  }
}
