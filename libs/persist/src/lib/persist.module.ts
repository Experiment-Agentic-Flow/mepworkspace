import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PersistConfig } from './config/models/PersistConfig';
import { PersistConfigService } from './config/services/persist-config.service';
import { EstimateModelsModule } from '@hcworkspace/data-models/estimate-models';

@NgModule({
  imports: [
    CommonModule,
    EstimateModelsModule
  ]
})
export class PersistModule {
    public static forRoot(config: PersistConfig): ModuleWithProviders {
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