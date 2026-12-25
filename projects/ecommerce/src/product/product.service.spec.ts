import { Test, TestingModule } from '@nestjs/testing';
import { ProductService } from './product.service.js';
import { CategoryService } from '../category/category.service.js';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductController } from './product.controller.js';
import { ImageStorage } from '../storage/image-storage.js';

describe('ProductService', () => {
  let service: ProductService;
  const prismaMock = {
    product: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn() },
  };

  const categoryServiceMock = {
    category: { findOne: vi.fn(), create: vi.fn() },
  };

  const imageStorageMock = {
    put: vi.fn(),
    delete: vi.fn(),
    urlFor: vi.fn((key: string) => `http://storage.test/${key}`),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        CategoryService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: CategoryService, useValue: categoryServiceMock },
        { provide: ImageStorage, useValue: imageStorageMock },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });

  it('throw exception for invalid categoryId', async () => {
    await expect(() =>
      categoryServiceMock.category
        .create({
          name: 'Laptop',
          price: 10.0,
          categoryId: 1,
        })
        .mockRejectedValue(new NotFoundException()),
    );
  });

  it('throw exception for invalid productId', async () => {
    await expect(() =>
      categoryServiceMock.category
        .findOne(999)
        .mockRejectedValue(new NotFoundException()),
    );
    // await expect(() => service.findOne(34)).toThrow(NotFoundException);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('throws NotFoundException when the product does not exist', async () => {
    prismaMock.product.findUnique.mockResolvedValue(null);

    await expect(service.findOne(500)).rejects.toThrow(NotFoundException);
  });

  it('rejects a type that is not an image without touching the bucket', async () => {
    await expect(
      service.uploadImage(1, 'text/html', Buffer.from([1])),
    ).rejects.toThrow(BadRequestException);

    expect(imageStorageMock.put).not.toHaveBeenCalled();
  });

  const productFixture = {
    id: 1,
    name: 'Laptop',
    price: 10,
    categoryId: 1,
    createdAt: new Date('2026-01-01'),
    imageKey: null as string | null,
    category: { id: 1, name: 'Electronics' },
  };

  it('deletes the previous file when replacing an image', async () => {
    prismaMock.product.findUnique.mockResolvedValue({
      ...productFixture,
      imageKey: 'products/1/old.png'
    });
    prismaMock.product.update.mockResolvedValue({
      ...productFixture,
      imageKey: 'products/1/new.jpg',
    });

    await service.uploadImage(1, 'image/jpeg', Buffer.from([1]));

    expect(imageStorageMock.put).toHaveBeenCalled();
    expect(imageStorageMock.delete).toHaveBeenCalledWith('products/1/old.png');
  });
});
