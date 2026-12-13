import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { ImageStorage } from './image-storage.js';
import { Injectable } from '@nestjs/common';

@Injectable()
export class S3ImageStorage extends ImageStorage {
  private readonly endpoint = (
    process.env.STORAGE_ENDPOINT ?? 'http://localhost:9090'
  ).replace(/\/+$/, '');
  private readonly bucket = process.env.STORAGE_BUCKET ?? 'product-images';
  private readonly s3 = new S3Client({
    endpoint: this.endpoint,
    region: process.env.STORAGE_REGION ?? 'us-east-1',
    credentials: {
      accessKeyId: process.env.STORAGE_ACCESS_KEY ?? 'local-dev-access-key',
      secretAccessKey: process.env.STORAGE_SECRET_KEY ?? 'local-dev-secret-key',
    },
    forcePathStyle: true,
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  });

  async put(key: string, content: Buffer, contentType: string): Promise<void> {
    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: content,
        ContentType: contentType,
      }),
    );
  }

  async delete(key: string): Promise<void> {
    await this.s3.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }

  urlFor(key: string): string {
    return `${this.endpoint}/${this.bucket}/${key}`;
  }
}
