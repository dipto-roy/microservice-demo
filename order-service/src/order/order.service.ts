import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order } from '@prisma/client';

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    try {
      const order = await this.prisma.order.create({
        data: {
          productName: createOrderDto.productName,
          price: createOrderDto.price,
          userId: createOrderDto.userId,
        },
      });

      this.logger.log(`Order created successfully: ${order.id}`);
      return order;
    } catch (error) {
      this.logger.error(`Failed to create order: ${error.message}`);
      throw error;
    }
  }

  async findByUserId(userId: string): Promise<Order[]> {
    try {
      const orders = await this.prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      this.logger.log(`Retrieved ${orders.length} orders for user ${userId}`);
      return orders;
    } catch (error) {
      this.logger.error(`Failed to fetch orders by user: ${error.message}`);
      throw error;
    }
  }

  async findById(id: string): Promise<Order | null> {
    try {
      const order = await this.prisma.order.findUnique({
        where: { id },
      });

      return order;
    } catch (error) {
      this.logger.error(`Failed to find order by id: ${error.message}`);
      throw error;
    }
  }

  async findAll(): Promise<Order[]> {
    try {
      const orders = await this.prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
      });

      this.logger.log(`Retrieved ${orders.length} orders`);
      return orders;
    } catch (error) {
      this.logger.error(`Failed to fetch orders: ${error.message}`);
      throw error;
    }
  }
}
