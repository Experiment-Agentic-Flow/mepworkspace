import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectFilesDataAccessConfig } from './+state/config/projects-files-data-access.config';

@NgModule({
  imports: [CommonModule],
})
export class SharedPlatformProjectFilesDataAccessModule {
  static forRoot(
    config: ProjectFilesDataAccessConfig
  ): ModuleWithProviders<SharedPlatformProjectFilesDataAccessModule> {
    return {
      ngModule: SharedPlatformProjectFilesDataAccessModule,
      providers: [{ provide: ProjectFilesDataAccessConfig, useValue: config }],
    };
  }
}
