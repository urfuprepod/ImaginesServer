import { Entity, ManyToMany, PrimaryColumn } from 'typeorm';
import { Issue } from '../issues/issue.entity';

@Entity('authors')
export class Author {
  @PrimaryColumn('text')
  name!: string;

  @ManyToMany(() => Issue, (issue) => issue.authors)
  issues!: Issue[];
}
