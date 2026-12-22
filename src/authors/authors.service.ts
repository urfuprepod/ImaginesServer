import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import type { AuthorDto } from './author.dto';
import { Author } from './author.entity';

function handleWriteError(error: unknown): never {
  if (error instanceof QueryFailedError && 'code' in error.driverError && error.driverError.code === '23505') {
    throw new ConflictException('Автор с таким именем уже существует');
  }
  throw error;
}

@Injectable()
export class AuthorsService {
  constructor(@InjectRepository(Author) private readonly authors: Repository<Author>) {}

  async list() {
    const authors = await this.authors.find({ select: { name: true }, order: { name: 'ASC' } });
    return authors.map(({ name }) => ({ id: name, name }));
  }

  async create(input: AuthorDto) {
    const name = input.name.trim();
    try {
      await this.authors.insert({ name });
      return { id: name, name };
    } catch (error) {
      handleWriteError(error);
    }
  }

  async update(currentName: string, input: AuthorDto) {
    const name = input.name.trim();
    try {
      const result = await this.authors.update({ name: currentName }, { name });
      if (!result.affected) throw new NotFoundException('Автор не найден');
      return { id: name, name };
    } catch (error) {
      handleWriteError(error);
    }
  }
}
