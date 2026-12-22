import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable } from '@nestjs/common';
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

  async list(categoryId: string) {
    if (categoryId !== 'images' && categoryId !== 'issues') {
      throw new BadRequestException('Unknown file category');
    }
    const files = await this.files.find({
      where: categoryId === 'images'
        ? ['image/png', 'image/jpeg', 'image/webp'].map(mimeType => ({ mimeType }))
        : { mimeType: 'application/pdf' },
      order: { id: 'ASC' },
    });
    return files.map(({ id, label, size, mimeType }) => {
      const extension = mimeType.split('/')[1];
      return { name: label || id + '.' + extension, size, extension, categoryId, path: '/api/files/' + id };
    });
  }

  findForDownload(id: string) {
    return this.files.findOne({
      where: { id },
      select: { contents: true, mimeType: true, size: true },
    });
  }
}
