import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CategoryService {
  private categories = [
    { id: 1, name: 'Food' },
    { id: 2, name: 'Education' },
  ];

  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany();
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });
    if (!category) throw new NotFoundException(`Category ${id} not found`);
    return category;
  }

  async create(dto: CreateCategoryDto) {
    const existingCategory = await this.prisma.category.findUnique({
      where: {
        name: dto.name,
      },
    });

    if (existingCategory) {
      throw new ConflictException('Category name already exists');
    }

    return this.prisma.category.create({
      data: dto,
    });
  }

  async update(id: number, dto: UpdateCategoryDto) {
    await this.findOne(id);

    const existingCategory = await this.prisma.category.findUnique({
      where: {
        name: dto.name,
      },
    });

    if (existingCategory) {
      throw new ConflictException('Category name already exists');
    }

    const category = await this.prisma.category.update({
      where: { id },
      data: dto,
    });
    return category;
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.category.delete({ where: { id } });
    return {
      removed: true,
    };
  }
}
