import { CategoryResponseDto } from '../../../category/dto/response/category-response.dto.js';
import { Product } from '../../../generated/prisma/client.js';

export class ProductResponseDto {
  id: number;
  name: string;
  price: string;
  categoryId: number;
  category?: CategoryResponseDto;
  createdAt: Date;
  imageUrl: string | null;

  static fromEntity(
    entity: Product & { category?: CategoryResponseDto },
    imageUrl: string | null,
  ): ProductResponseDto {
    const response = new ProductResponseDto();
    response.id = entity.id;
    response.name = entity.name;
    response.price = entity.price.toString();
    response.categoryId = entity.categoryId;
    if (entity.category) {
      response.category = CategoryResponseDto.fromEntity(entity.category);
    }
    response.createdAt = entity.createdAt;
    response.imageUrl = imageUrl;

    return response;
  }
}
