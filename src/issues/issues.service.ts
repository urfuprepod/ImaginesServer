import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Author } from '../authors/author.entity';
import { IssueDto } from './issue.dto';
import { Issue } from './issue.entity';

@Injectable()
export class IssuesService {
  constructor(
    @InjectRepository(Issue)
    private readonly issues: Repository<Issue>,
  ) {}

  async list() {
    const issues = await this.issues.find({
      relations: { authors: true },
      order: { title: 'ASC', id: 'ASC' },
    });
    return issues.map(toResponse);
  }

  async get(id: string) {
    const issue = await this.issues.findOne({
      where: { id },
      relations: { authors: true },
    });
    if (!issue) {
      throw new NotFoundException('Issue not found');
    }

    return toResponse(issue);
  }

  private async issueValues(manager: EntityManager, input: IssueDto) {
    return {
      title: input.title,
      description: input.description ?? '',
      link: input.link,
      authors: await this.getAuthors(manager, input.authors),
    };
  }

  create(input: IssueDto) {
    return this.issues.manager.transaction(async manager => {
      const issues = manager.getRepository(Issue);
      const issue = issues.create({ id: randomUUID(), ...await this.issueValues(manager, input) });
      return toResponse(await issues.save(issue));
    });
  }

  update(id: string, input: IssueDto) {
    return this.issues.manager.transaction(async (manager) => {
      const issues = manager.getRepository(Issue);
      const issue = await issues.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!issue) {
        throw new NotFoundException('Issue not found');
      }

      Object.assign(issue, await this.issueValues(manager, input));
      return toResponse(await issues.save(issue));
    });
  }

  async remove(id: string) {
    const result = await this.issues.delete({ id });
    if (result.affected === 0) {
      throw new NotFoundException('Issue not found');
    }
  }

  private async getAuthors(manager: EntityManager, names: string[]) {
    const uniqueNames = [...new Set(names)];
    if (!uniqueNames.length) throw new BadRequestException('Выберите хотя бы одного автора');
    const authors = await manager.getRepository(Author).find({
      where: uniqueNames.map(name => ({ name })),
    });
    if (authors.length !== uniqueNames.length) {
      throw new BadRequestException('Выберите авторов из списка');
    }

    return authors;
  }
}

function toResponse(issue: Issue) {
  return {
    id: issue.id,
    title: issue.title,
    description: issue.description,
    link: issue.link,
    authors: issue.authors.map(({ name }) => name).sort(),
  };
}
