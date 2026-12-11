import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('stored_files')
export class StoredFile {
  @PrimaryColumn('uuid')
  id!: string;

  @Column('text')
  mimeType!: string;

  @Column('integer')
  size!: number;

  @Column('text', { nullable: true })
  label!: string | null;

  @Column('bytea', { select: false })
  contents!: Buffer;
}
