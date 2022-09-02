import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { TwinePersistConfig } from './config/models/TwinePersistConfig';
import { TwinePersistConfigService } from './config/services/twine-persist-config.service';

@NgModule({
  imports: [CommonModule],
  providers: [],
})
export class TwinePersistModule {
  public static forRoot(config: TwinePersistConfig): ModuleWithProviders<TwinePersistModule> {
    return {
      ngModule: TwinePersistModule,
      providers: [
        {
          provide: TwinePersistConfigService,
          useValue: config,
        },
      ],
    };
  }
}
