import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MyContentDataAccessConfig } from './config/my-content-access.config';

@NgModule({
  imports: [CommonModule]
})
export class HcuiContentProvidersMyContentDataAccessModule {
  static forRoot(config: MyContentDataAccessConfig): ModuleWithProviders<HcuiContentProvidersMyContentDataAccessModule> {
    return {
      ngModule: HcuiContentProvidersMyContentDataAccessModule,
      providers: [{ provide: MyContentDataAccessConfig, useValue: config }]
    };
  }
}
