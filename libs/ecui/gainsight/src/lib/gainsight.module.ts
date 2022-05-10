import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GainsightConfig } from '..';
import { GainsightConfigService } from './services/GainsightConfigService';

@NgModule({
  imports: [CommonModule]
})
export class GainsightModule {

  static forRoot(config: GainsightConfig): ModuleWithProviders<GainsightModule> {
    return {
      ngModule: GainsightModule,
      providers: [{ provide: GainsightConfigService, useValue: config }]
    };
  }
}
