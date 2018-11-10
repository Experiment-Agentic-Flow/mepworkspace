import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PersistConfig } from './config/models/PersistConfig';
import { PersistConfigService } from './config/services/persist-config.service';

@NgModule({
    EffectsModule.forFeature([EstimatesEffects]),
  imports: [
    CommonModule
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
      ]
    }
  }

}