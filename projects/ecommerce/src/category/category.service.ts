import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CategoryResponseDto } from './dto/response/category-response.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { RemoveResponseDto } from '../common/dto/response/remove-response.dto.js';

@Injectable()
export class CategoryService {
  constructor(private readonly prismaService: PrismaService) {}

  async findAll(): Promise<CategoryResponseDto[]> {
    const data = await this.prismaService.category.findMany();
    return data.map((it) => CategoryResponseDto.fromEntity(it));
  }

  async findOne(id: number): Promise<CategoryResponseDto> {
    const getCategory = await this.prismaService.category.findUnique({
      where: { id },
    });
    if (!getCategory) throw new NotFoundException(`Category ${id} not found`);
    return CategoryResponseDto.fromEntity(getCategory);
  }

  async create(dto: CreateCategoryDto): Promise<CategoryResponseDto> {
    await this.existByName(dto.name);

    try {
      const createdCategory = await this.prismaService.category.create({
        data: dto,
      });
      return CategoryResponseDto.fromEntity(createdCategory);
    } catch (error) {
      this.rethrowKnownError(error);
    }
  }

  async update(
    id: number,
    dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    const foundCategory = await this.findOne(id);

    if (!dto.name || dto.name === foundCategory.name) {
      return foundCategory;
    }

    await this.existByName(dto.name);

    try {
      const updateCategory = await this.prismaService.category.update({
        where: { id },
        data: dto,
      });
      return CategoryResponseDto.fromEntity(updateCategory);
    } catch (error) {
      this.rethrowKnownError(error);
    }
  }

  async remove(id: number): Promise<RemoveResponseDto> {
    const foundCategory = await this.prismaService.category.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!foundCategory) throw new NotFoundException(`Category ${id} not found`);

    try {
      await this.prismaService.category.delete({
        where: { id },
        select: { id: true },
      });
    } catch (error) {
      this.rethrowKnownError(error);
    }

    return RemoveResponseDto.from(true);
  }

  private async existByName(name: string): Promise<void> {
    const getCategory = await this.prismaService.category.findUnique({
      where: { name },
      select: { id: true },
    });

    const existed = getCategory !== null;
    if (existed) {
      throw new ConflictException('The category name is already exist!');
    }
  }

  private rethrowKnownError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('The category name is already exist!');
      }

      if (error.code === 'P2003') {
        throw new ConflictException(
          'The catgory still has products and can not be deleted.',
        );
      }
    }
    throw error;
  }
}
