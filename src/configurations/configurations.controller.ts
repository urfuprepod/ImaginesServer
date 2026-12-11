import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Put } from '@nestjs/common';
import { ConfigurationBodyPipe } from './configuration-body.pipe';
import { CreateConfigurationDto, UpdateConfigurationDto } from './configuration.dto';
import type { CreateConfigurationInput, UpdateConfigurationInput } from './configuration.dto';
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
    @Body(new ConfigurationBodyPipe(CreateConfigurationDto, true)) input: CreateConfigurationInput,
  ) {
    return this.configurations.create(input);
  }

  @Patch(':name')
  update(
    @Param('name') name: string,
    @Body(new ConfigurationBodyPipe(UpdateConfigurationDto)) input: UpdateConfigurationInput,
  ) {
    return this.configurations.update(name, input);
  }

  @Delete(':name')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('name') name: string) {
    return this.configurations.remove(name);
  }
}
