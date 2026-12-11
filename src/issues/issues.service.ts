import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Author } from '../authors/author.entity';
import { CreateIssueDto, UpdateIssueDto } from './issue.dto';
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

  create(input: CreateIssueDto) {
    return this.issues.manager.transaction(async (manager) => {
      const issues = manager.getRepository(Issue);
      const issue = issues.create({
        id: randomUUID(),
        title: input.title,
        description: input.description ?? '',
        authors: await this.ensureAuthors(manager, input.authors ?? []),
      });
      return toResponse(await issues.save(issue));
    });
  }

  async update(id: string, input: UpdateIssueDto) {
    const { title, description, authors } = input;
    if (title === undefined && description === undefined && authors === undefined) {
      throw new BadRequestException('Provide at least one issue field');
    }

    return this.issues.manager.transaction(async (manager) => {
      const issues = manager.getRepository(Issue);
      const issue = await issues.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!issue) {
        throw new NotFoundException('Issue not found');
      }

      issues.merge(issue, { title, description });
      if (authors !== undefined) {
        issue.authors = await this.ensureAuthors(manager, authors);
      }
      await issues.save(issue);
      const updated = await issues.findOneOrFail({
        where: { id },
        relations: { authors: true },
      });
      return toResponse(updated);
    });
  }

  async remove(id: string) {
    const result = await this.issues.delete({ id });
    if (result.affected === 0) {
      throw new NotFoundException('Issue not found');
    }
  }

  private async ensureAuthors(manager: EntityManager, names: string[]) {
    const authors = [...new Set(names.map((name) => name.trim()))]
      .sort()
      .map((name) => manager.create(Author, { name }));
    if (authors.length > 0) {
      await manager.createQueryBuilder()
        .insert()
        .into(Author)
        .values(authors)
        .orIgnore()
        .execute();
    }

    return authors;
  }
}

function toResponse(issue: Issue) {
  return {
    id: issue.id,
    title: issue.title,
    description: issue.description,
    authors: issue.authors.map(({ name }) => name).sort(),
  };
}
