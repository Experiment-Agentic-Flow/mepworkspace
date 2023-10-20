import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedContentProvidersLuckinsDataAccessModule } from '@hcworkspace/hcui/content-provider/luckins/data-access';
import { LuckinsConfig } from './config/luckins.config';

@NgModule({
  imports: [
    CommonModule,
    SharedContentProvidersLuckinsDataAccessModule,
  ]
})
export class HcuiLegacyLuckinsModule {
  static forRoot(config: LuckinsConfig): ModuleWithProviders<HcuiLegacyLuckinsModule> {
    return {
      ngModule: HcuiLegacyLuckinsModule,
      providers: [{ provide: LuckinsConfig, useValue: config }],
    };
  }
}
