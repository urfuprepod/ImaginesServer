import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

@Entity('configurations')
export class Configuration {
  @PrimaryColumn('uuid')
  id!: string;

  @Column('text', { unique: true })
  name!: string;

  @Column('text', { nullable: true })
  description!: string | null;

  @Column('text', { nullable: true })
  folderKey!: string | null;

  @Column('jsonb', { nullable: true })
  config!: null | boolean | number | string | unknown[] | Record<string, unknown>;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
