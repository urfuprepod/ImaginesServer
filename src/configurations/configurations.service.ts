import { seedConfigurations } from './seed-configurations';
import { randomUUID } from 'node:crypto';
import { ConflictException, Injectable, NotFoundException, type OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import type { ConfigurationInput } from './configuration.dto';
import { Configuration } from './configuration.entity';

const rethrowWriteError = (error: unknown): never => {
  if (error instanceof QueryFailedError && 'code' in error.driverError && error.driverError.code === '23505') {
    throw new ConflictException('Configuration name already exists');
  }
  throw error;
};

@Injectable()
export class ConfigurationsService implements OnModuleInit {
  constructor(
    @InjectRepository(Configuration)
    private readonly configurations: Repository<Configuration>,
  ) {}

  async onModuleInit() {
    await seedConfigurations(this.configurations.manager, 'empty');
  }

  list() {
    return this.configurations.find({ order: { folderKey: 'ASC', name: 'ASC' } });
  }

  async get(name: string) {
    const configuration = await this.configurations.findOneBy({ name });
    if (!configuration) {
      throw new NotFoundException('Configuration not found');
    }
    return configuration;
  }

  private configurationValues(input: ConfigurationInput) {
    return {
      name: input.name,
      description: input.description ?? null,
      folderKey: input.folderKey ?? null,
      config: input.config,
    };
  }

  async create(input: ConfigurationInput) {
    const configuration = this.configurations.create({ id: randomUUID(), ...this.configurationValues(input) });
    try {
      return await this.configurations.save(configuration);
    } catch (error) {
      rethrowWriteError(error);
    }
  }

  async update(name: string, input: ConfigurationInput) {
    try {
      return await this.configurations.manager.transaction(async manager => {
        const configurations = manager.getRepository(Configuration);
        const configuration = await configurations.findOne({
          where: { name },
          lock: { mode: 'pessimistic_write' },
        });
        if (!configuration) {
          throw new NotFoundException('Configuration not found');
        }

        Object.assign(configuration, this.configurationValues(input));
        return configurations.save(configuration);
      });
    } catch (error) {
      rethrowWriteError(error);
    }
  }

  async remove(name: string) {
    const result = await this.configurations.delete({ name });
    if (result.affected === 0) {
      throw new NotFoundException('Configuration not found');
    }
  }
}
