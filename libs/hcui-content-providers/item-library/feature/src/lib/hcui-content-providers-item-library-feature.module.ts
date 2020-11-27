import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemLibraryProviderConfig } from './config/item-library-provider.config';

@NgModule({
  imports: [CommonModule]
})
export class HcuiContentProvidersItemLibraryFeatureModule {
  static forRoot(config: ItemLibraryProviderConfig): ModuleWithProviders<HcuiContentProvidersItemLibraryFeatureModule>{
    return {
      ngModule: HcuiContentProvidersItemLibraryFeatureModule,
      providers:[{provide: ItemLibraryProviderConfig, useValue: config}]
    }
  }
}
