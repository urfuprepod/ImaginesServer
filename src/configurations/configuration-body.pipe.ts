import { BadRequestException, PipeTransform, Type, ValidationPipe } from '@nestjs/common';
import type { JsonValue } from './configuration.entity';

export class ConfigurationBodyPipe implements PipeTransform {
  private readonly validation = new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  constructor(
    private readonly metadataType: Type,
    private readonly requireConfig = false,
  ) {}

  async transform(body: Record<string, JsonValue> | undefined) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new BadRequestException('Expected a JSON object');
    }

    // Validate the envelope separately so DTO transformation cannot modify the configuration JSON.
    const { config, ...metadata } = body;
    if (this.requireConfig && config === undefined) {
      throw new BadRequestException('config is required');
    }

    const validated = await this.validation.transform(metadata, {
      type: 'body',
      metatype: this.metadataType,
    });
    return { ...validated, config };
  }
}
