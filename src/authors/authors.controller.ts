import { Body, Controller, Get, HttpCode, HttpStatus, Param, Put } from '@nestjs/common';
import { AuthorDto } from './author.dto';
import { AuthorsService } from './authors.service';

@Controller('authors')
export class AuthorsController {
  constructor(private readonly authors: AuthorsService) {}

  @Get()
  list() {
    return this.authors.list();
  }

  @Put()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() input: AuthorDto) {
    return this.authors.create(input);
  }

  @Put(':name')
  update(@Param('name') name: string, @Body() input: AuthorDto) {
    return this.authors.update(name, input);
  }
}
