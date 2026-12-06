import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { CategoryService } from '../category/category.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ProductService {
  constructor(
    private readonly categoryService: CategoryService,
    private readonly prisma: PrismaService,
  ) {}

  async findAll() {
    return this.prisma.product.findMany({
      include: {
        category: true,
      },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  async create(dto: CreateProductDto) {
    await this.categoryService.findOne(dto.categoryId);
    const product = await this.prisma.product.create({
      data: dto,
      include: { category: true },
    });
    return product;
  }

  async update(id: number, dto: UpdateProductDto) {
    if (dto.categoryId) {
      await this.categoryService.findOne(dto.categoryId);
    }

    await this.findOne(id);
    const product = await this.prisma.product.update({
      where: { id },
      data: dto,
      include: { category: true },
    });
    return product;
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.product.delete({ where: { id } });
    return {
      removed: true,
    };
  }
}
