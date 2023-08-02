import { TakeoffConfig } from './config/takeoff.config';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';

@NgModule({
  imports: [
    CommonModule,
  ],
})
export class HcuiLegacyTakeoffDataAccessModule {
  static forRoot(config: TakeoffConfig): ModuleWithProviders<HcuiLegacyTakeoffDataAccessModule> {
    return {
      ngModule: HcuiLegacyTakeoffDataAccessModule,
      providers: [{ provide: TakeoffConfig, useValue: config }],
    };
  }
}
