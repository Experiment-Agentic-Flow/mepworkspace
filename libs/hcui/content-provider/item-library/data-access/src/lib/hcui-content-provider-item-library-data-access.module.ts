import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MyContentDataAccessConfig } from './config/my-content-access.config';

@NgModule({
  imports: [CommonModule],
})
export class HcuiContentProviderItemLibraryDataAccessModule {
  static forRoot(
    config: MyContentDataAccessConfig
  ): ModuleWithProviders<HcuiContentProviderItemLibraryDataAccessModule> {
    return {
      ngModule: HcuiContentProviderItemLibraryDataAccessModule,
      providers: [{ provide: MyContentDataAccessConfig, useValue: config }],
    };
  }
}
