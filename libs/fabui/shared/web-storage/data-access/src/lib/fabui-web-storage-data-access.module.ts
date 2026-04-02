import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { WebStorageDataAccessConfig } from './config/web-storage.config';

@NgModule({
  imports: [
    CommonModule,
  ],
})
export class FabuiWebStorageDataAccessModule {
  static forRoot(config: WebStorageDataAccessConfig): ModuleWithProviders<FabuiWebStorageDataAccessModule> {
    return {
      ngModule: FabuiWebStorageDataAccessModule,
      providers: [{ provide: WebStorageDataAccessConfig, useValue: config }],
    };
  }
}
