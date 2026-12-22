import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Put } from '@nestjs/common';
import { ConfigurationBodyPipe } from './configuration-body.pipe';
import type { ConfigurationInput } from './configuration.dto';
import { ConfigurationsService } from './configurations.service';

@Controller('configurations')
export class ConfigurationsController {
  constructor(private readonly configurations: ConfigurationsService) {}

  @Get()
  list() {
    return this.configurations.list();
  }

  @Get(':name')
  get(@Param('name') name: string) {
    return this.configurations.get(name);
  }

  @Put()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body(ConfigurationBodyPipe) input: ConfigurationInput,
  ) {
    return this.configurations.create(input);
  }

  @Put(':name')
  update(
    @Param('name') name: string,
    @Body(ConfigurationBodyPipe) input: ConfigurationInput,
  ) {
    return this.configurations.update(name, input);
  }

  @Delete(':name')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('name') name: string) {
    return this.configurations.remove(name);
  }
}
