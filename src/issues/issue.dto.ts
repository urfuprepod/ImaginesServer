import { ArrayNotEmpty, IsArray, IsString, IsUrl, Matches, ValidateIf } from 'class-validator';

const IsIssueLink = () => IsUrl(
  { protocols: ['http', 'https'], require_protocol: true, require_tld: false },
  { message: 'Укажите ссылку с протоколом http:// или https://' },
);

export class IssueDto {
  @ValidateIf((_body, value) => value !== undefined)
  @IsString()
  description?: string;

  @IsString()
  @Matches(/\S/)
  title!: string;

  @IsIssueLink()
  link!: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @Matches(/\S/, { each: true })
  authors!: string[];
}
