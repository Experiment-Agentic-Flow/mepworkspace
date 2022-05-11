import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepFeatureConfig } from './config/MepFeatureConfig';
import { MepFeatureConfigService } from './config/MepFeatureConfigService';

@NgModule({
  imports: [CommonModule]
})
export class MepfeatureModule {

  static forRoot(config: MepFeatureConfig): ModuleWithProviders<MepfeatureModule> {
    return {
      ngModule: MepfeatureModule,
      providers: [{ provide: MepFeatureConfigService, useValue: config }]
    };
  }
  
}

