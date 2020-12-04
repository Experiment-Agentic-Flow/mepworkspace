import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PersistConfigService } from './config/services/persist-config.service';
import { EstimateModelsModule, PersistConfig } from '@hcworkspace/data-models/estimate-models';
import { McaaAuthService } from './services/mcaa-auth.service';

@NgModule({
  imports: [
    CommonModule,
    EstimateModelsModule
  ],
  providers: [McaaAuthService]
})
export class PersistModule {
    public static forRoot(config: PersistConfig): ModuleWithProviders<PersistModule> {
      return {
        ngModule: PersistModule,
        providers: [
          {
            provide: PersistConfigService,
            useValue: config
          }
        ]
      }
    }

}