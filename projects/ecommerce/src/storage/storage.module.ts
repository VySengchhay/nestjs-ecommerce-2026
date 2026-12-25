import { Module } from '@nestjs/common';
import { S3ImageStorage } from './s3-image-storage.js';
import { ImageStorage } from './image-storage.js';

@Module({
  providers: [{ provide: ImageStorage, useClass: S3ImageStorage }],
  exports: [ImageStorage],
})
export class StorageModule {}
