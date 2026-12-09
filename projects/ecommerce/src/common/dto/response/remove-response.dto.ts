export class RemoveResponseDto {
  removed: boolean;

  static from(removed: boolean): RemoveResponseDto {
    const response = new RemoveResponseDto();

    response.removed = removed;
    return response;
  }
}
