import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemLibraryDataAccessConfig } from './config/item-library-access.config';

@NgModule({
  imports: [CommonModule]
})
export class HcuiContentProvidersItemLibraryDataAccessModule {
  static forRoot(config: ItemLibraryDataAccessConfig): ModuleWithProviders<HcuiContentProvidersItemLibraryDataAccessModule> {
    return {
      ngModule: HcuiContentProvidersItemLibraryDataAccessModule,
      providers: [{ provide: ItemLibraryDataAccessConfig, useValue: config }]
    };
  }
}
