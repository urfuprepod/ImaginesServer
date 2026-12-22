import { IsString, Matches } from 'class-validator';

export class AuthorDto {
  @IsString()
  @Matches(/[^\s.]/, { message: 'Укажите имя автора' })
  name!: string;
}
