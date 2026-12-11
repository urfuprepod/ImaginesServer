import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StoredFile } from './stored-file.entity';

type NewFile = Pick<StoredFile, 'contents' | 'mimeType' | 'size' | 'label'>;

@Injectable()
export class FilesService {
  constructor(
    @InjectRepository(StoredFile)
    private readonly files: Repository<StoredFile>,
  ) {}

  async save(file: NewFile) {
    const { id, mimeType, size, label } = await this.files.save({
      ...file,
      id: randomUUID(),
    });
    return { id, mimeType, size, label };
  }

  findForDownload(id: string) {
    return this.files.findOne({
      where: { id },
      select: { contents: true, mimeType: true, size: true },
    });
  }
}
