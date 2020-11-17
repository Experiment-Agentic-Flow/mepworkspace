import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemLibraryDataAccessConfig } from './config/item-library-access.config';

@NgModule({
  imports: [CommonModule]
})
export class SharedContentProvidersItemLibraryDataAccessModule {
  static forRoot(config: ItemLibraryDataAccessConfig): ModuleWithProviders<SharedContentProvidersItemLibraryDataAccessModule> {
    return {
      ngModule: SharedContentProvidersItemLibraryDataAccessModule,
      providers: [{ provide: ItemLibraryDataAccessConfig, useValue: config }]
    };
  }
}
