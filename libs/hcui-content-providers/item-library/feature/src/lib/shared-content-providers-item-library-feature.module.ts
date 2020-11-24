import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemLibraryProviderConfig } from './config/item-library-provider.config';

@NgModule({
  imports: [CommonModule]
})
export class SharedContentProvidersItemLibraryFeatureModule {
  static forRoot(config: ItemLibraryProviderConfig): ModuleWithProviders<SharedContentProvidersItemLibraryFeatureModule>{
    return {
      ngModule: SharedContentProvidersItemLibraryFeatureModule,
      providers:[{provide: ItemLibraryProviderConfig, useValue: config}]
    }
  }
}
