import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryColumn('uuid')
  id!: string;

  @Column('text', { unique: true })
  name!: string;

  @Column('text', { select: false })
  passwordHash!: string;

  @Column('boolean', { default: false })
  isAdmin!: boolean;
}
