import { IsString, Length, Matches } from 'class-validator';

export class LoginDto {
  @IsString()
  @Length(1, 100)
  @Matches(/\S/)
  name!: string;

  @IsString()
  @Length(1, 256)
  password!: string;
}
