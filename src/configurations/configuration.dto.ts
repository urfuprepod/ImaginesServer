import { IsOptional, IsString, Matches } from 'class-validator';
import type { JsonValue } from './configuration.entity';

export class ConfigurationDto {
  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsString()
  @Matches(/\S/)
  folderKey?: string | null;

  @IsString()
  @Matches(/\S/)
  name!: string;
}

export type ConfigurationInput = ConfigurationDto & { config: JsonValue };
