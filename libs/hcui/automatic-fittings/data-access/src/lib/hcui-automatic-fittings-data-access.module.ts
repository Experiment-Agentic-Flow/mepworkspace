import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoFittingsConfig } from './config/auto-fittings.config';

@NgModule({
  imports: [CommonModule],
})
export class HcuiAutomaticFittingsDataAccessModule {
  static forRoot(config: AutoFittingsConfig): ModuleWithProviders<HcuiAutomaticFittingsDataAccessModule> {
    return {
      ngModule: HcuiAutomaticFittingsDataAccessModule,
      providers: [{ provide: AutoFittingsConfig, useValue: config }],
    };
  }
}
