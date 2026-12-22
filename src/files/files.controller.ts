import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  Header,
  NotFoundException,
  Param,
  ParseFilePipe,
  ParseUUIDPipe,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminRead } from '../auth/admin-jwt.guard';
import { FilesService } from './files.service';
import { UploadFileDto } from './upload-file.dto';

const maxFileSize = 10 * 1024 * 1024;
const allowedMimeTypes = /^(application\/pdf|image\/(jpeg|png|webp))$/;

interface UploadedDocument {
  buffer: Buffer;
  mimetype: string;
  size: number;
}

@Controller('files')
export class FilesController {
  constructor(private readonly files: FilesService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: maxFileSize, fields: 1, fieldSize: 1024 },
    }),
  )
  async upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new FileTypeValidator({
            fileType: allowedMimeTypes,
            overrideMimeType: true,
          }),
        ],
      }),
    )
    file: UploadedDocument,
    @Body() body: UploadFileDto,
  ) {
    const saved = await this.files.save({
      mimeType: file.mimetype,
      size: file.size,
      label: body.label ?? null,
      contents: file.buffer,
    });

    return {
      ...saved,
      downloadUrl: `/api/files/${saved.id}`,
    };
  }

  @Get()
  @AdminRead()
  @Header('Cache-Control', 'no-store')
  list(@Query('categoryId') categoryId: string) {
    return this.files.list(categoryId);
  }

  @Get(':id')
  @Header('X-Content-Type-Options', 'nosniff')
  async download(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    const file = await this.files.findForDownload(id);
    if (!file) {
      throw new NotFoundException('File not found');
    }

    const extension = file.mimeType === 'application/pdf'
      ? 'pdf'
      : file.mimeType.slice('image/'.length);
    return new StreamableFile(file.contents, {
      type: file.mimeType,
      disposition: `attachment; filename="${id}.${extension}"`,
      length: file.size,
    });
  }
}
