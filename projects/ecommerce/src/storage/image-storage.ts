export abstract class ImageStorage {
  abstract put(key: string, content: Buffer, contentType: string): Promise<void>;

  abstract delete(key: string): Promise<void>;

  //The public URL a browser can load the object from
  abstract urlFor(key: string): string;
}