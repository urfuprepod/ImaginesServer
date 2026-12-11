import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { AuthorsModule } from './authors/authors.module';
import { ConfigurationsModule } from './configurations/configurations.module';
import database from './database';
import { FilesController } from './files/files.controller';
import { FilesService } from './files/files.service';
import { StoredFile } from './files/stored-file.entity';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { IssuesModule } from './issues/issues.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({ ...database.options, retryAttempts: 1 }),
    TypeOrmModule.forFeature([StoredFile]),
    AuthModule,
    AuthorsModule,
    ConfigurationsModule,
    IssuesModule,
  ],
  controllers: [HealthController, FilesController],
  providers: [HealthService, FilesService],
})
export class AppModule {}
