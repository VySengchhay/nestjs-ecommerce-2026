import { Module } from '@nestjs/common';
import { ProductController } from './product.controller.js';
import { ProductService } from './product.service.js';
import { CategoryModule } from '../category/category.module.js';
import { StorageModule } from '../storage/storage.module.js';

@Module({
  imports: [CategoryModule, StorageModule],
  controllers: [ProductController],
  providers: [ProductService]
})
export class ProductModule {}
