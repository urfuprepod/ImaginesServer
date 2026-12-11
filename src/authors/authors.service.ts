import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Author } from './author.entity';

@Injectable()
export class AuthorsService {
  constructor(@InjectRepository(Author) private readonly authors: Repository<Author>) {}

  async list() {
    const authors = await this.authors.find({ select: { name: true }, order: { name: 'ASC' } });
    return authors.map(({ name }) => ({ id: name, name }));
  }
}
