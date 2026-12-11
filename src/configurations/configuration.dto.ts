import { IsOptional, IsString, Matches, ValidateIf } from 'class-validator';
import type { JsonValue } from './configuration.entity';

class ConfigurationDetailsDto {
  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsString()
  @Matches(/\S/)
  folderKey?: string | null;
}

export class CreateConfigurationDto extends ConfigurationDetailsDto {
  @IsString()
  @Matches(/\S/)
  name!: string;
}

export class UpdateConfigurationDto extends ConfigurationDetailsDto {
  @ValidateIf((_body, value) => value !== undefined)
  @IsString()
  @Matches(/\S/)
  name?: string;
}

export type CreateConfigurationInput = CreateConfigurationDto & { config: JsonValue };
export type UpdateConfigurationInput = UpdateConfigurationDto & { config?: JsonValue };
