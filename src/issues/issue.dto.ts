import { IsArray, IsString, Matches, ValidateIf } from 'class-validator';

class IssueDetailsDto {
  @ValidateIf((_body, value) => value !== undefined)
  @IsString()
  description?: string;

  @ValidateIf((_body, value) => value !== undefined)
  @IsArray()
  @IsString({ each: true })
  @Matches(/\S/, { each: true })
  authors?: string[];
}

export class CreateIssueDto extends IssueDetailsDto {
  @IsString()
  @Matches(/\S/)
  title!: string;
}

export class UpdateIssueDto extends IssueDetailsDto {
  @ValidateIf((_body, value) => value !== undefined)
  @IsString()
  @Matches(/\S/)
  title?: string;
}
