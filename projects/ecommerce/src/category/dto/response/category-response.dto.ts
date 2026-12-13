import { Category } from '../../../generated/prisma/client.js';

export class CategoryResponseDto {
  id: number;
  name: string;

  static fromEntity(entity: Category): CategoryResponseDto {
    const response = new CategoryResponseDto();
    response.id = entity.id;
    response.name = entity.name;

    return response;
  }
}
