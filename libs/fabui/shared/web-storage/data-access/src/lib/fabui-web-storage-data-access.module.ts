import { ModuleWithProviders, NgModule } from '@angular/core';
import { WebStorageDataAccessConfig } from './config/web-storage.config';
import { WebStorageService } from './services/web-storage.service';

@NgModule({})
export class FabuiWebStorageDataAccessModule {
  static forRoot(config: WebStorageDataAccessConfig): ModuleWithProviders<FabuiWebStorageDataAccessModule> {
    return {
      ngModule: FabuiWebStorageDataAccessModule,
      providers: [{ provide: WebStorageDataAccessConfig, useValue: config }, WebStorageService],
    };
  }
}
