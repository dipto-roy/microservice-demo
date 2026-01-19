import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  Logger,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  private readonly logger = new Logger(OrdersController.name);

  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  async getAllOrders() {
    this.logger.log('Fetching all orders');
    return this.ordersService.getAllOrders();
  }

  @Post()
  async createOrder(@Request() req: any, @Body() createOrderDto: CreateOrderDto) {
    const userId = req.user.userId;
    this.logger.log(`Creating order for user: ${userId}`);
    return this.ordersService.createOrder(userId, createOrderDto);
  }

  @Get('my-orders')
  async getMyOrders(@Request() req: any) {
    const userId = req.user.userId;
    this.logger.log(`Fetching orders for user: ${userId}`);
    return this.ordersService.getOrdersByUserId(userId);
  }
}
