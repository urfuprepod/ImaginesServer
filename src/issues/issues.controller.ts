import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Put,
} from '@nestjs/common';
import { IssueDto } from './issue.dto';
import { IssuesService } from './issues.service';

@Controller('issues')
export class IssuesController {
  constructor(private readonly issues: IssuesService) {}

  @Get()
  list() {
    return this.issues.list();
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.issues.get(id);
  }

  @Put()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() input: IssueDto) {
    return this.issues.create(input);
  }

  @Put(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() input: IssueDto) {
    return this.issues.update(id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.issues.remove(id);
  }
}
