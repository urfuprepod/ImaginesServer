import { BadRequestException, PipeTransform, ValidationPipe } from '@nestjs/common';
import { ConfigurationDto } from './configuration.dto';
import type { JsonValue } from './configuration.entity';

export class ConfigurationBodyPipe implements PipeTransform {
  private readonly validation = new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  async transform(body: Record<string, JsonValue> | undefined) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new BadRequestException('Expected a JSON object');
    }

    // Validate the envelope separately so DTO transformation cannot modify the configuration JSON.
    const { config, ...metadata } = body;
    if (config === undefined) {
      throw new BadRequestException('config is required');
    }

    const validated = await this.validation.transform(metadata, {
      type: 'body',
      metatype: ConfigurationDto,
    });
    return { ...validated, config };
  }
}
