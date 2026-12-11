import { randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import type { CreateConfigurationInput, UpdateConfigurationInput } from './configuration.dto';
import { Configuration } from './configuration.entity';

const rethrowWriteError = (error: unknown): never => {
  if (error instanceof QueryFailedError && 'code' in error.driverError && error.driverError.code === '23505') {
    throw new ConflictException('Configuration name already exists');
  }
  throw error;
};

@Injectable()
export class ConfigurationsService {
  constructor(
    @InjectRepository(Configuration)
    private readonly configurations: Repository<Configuration>,
  ) {}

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

  async create(input: CreateConfigurationInput) {
    const configuration = this.configurations.create({
      id: randomUUID(),
      name: input.name,
      description: input.description ?? null,
      folderKey: input.folderKey ?? null,
      config: input.config,
    });
    try {
      return await this.configurations.save(configuration);
    } catch (error) {
      rethrowWriteError(error);
    }
  }

  async update(name: string, input: UpdateConfigurationInput) {
    const { name: nextName, description, folderKey, config } = input;
    if (nextName === undefined && description === undefined && folderKey === undefined && config === undefined) {
      throw new BadRequestException('Provide at least one configuration field');
    }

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

        if (nextName !== undefined) configuration.name = nextName;
        if (description !== undefined) configuration.description = description;
        if (folderKey !== undefined) configuration.folderKey = folderKey;
        if (config !== undefined) configuration.config = config;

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
