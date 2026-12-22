import { Column, Entity, JoinTable, ManyToMany, PrimaryColumn } from 'typeorm';
import { Author } from '../authors/author.entity';

@Entity('issues')
export class Issue {
  @PrimaryColumn('uuid')
  id!: string;

  @Column('text')
  title!: string;

  @Column('text', { default: '' })
  description!: string;

  @Column('text')
  link!: string;

  @ManyToMany(() => Author, (author) => author.issues)
  @JoinTable({ name: 'issue_authors' })
  authors!: Author[];
}
