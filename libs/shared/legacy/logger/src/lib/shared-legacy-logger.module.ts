import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { DxListModule, DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { LogsEffects } from './+state/logs.effects';
import { LOGS_FEATURE_KEY, initialState as logsInitialState, logsReducer } from './+state/logs.reducer';
import { LoggerConfig } from './config/logger.config';
import { LoggerConfigService } from './services/logger-config.service';

@NgModule({
  imports: [
    CommonModule,
    DxListModule, // TODO: this should be removed because it is not used inside this module, but maybe other modules depend on it by mistake
    DxPopupModule, // TODO: this should be removed because it is not used inside this module, but maybe other modules depend on it by mistake
    DxTemplateModule, // TODO: this should be removed because it is not used inside this module, but maybe other modules depend on it by mistake
    StoreModule.forFeature(LOGS_FEATURE_KEY, logsReducer, { initialState: logsInitialState }),
    EffectsModule.forFeature([LogsEffects]),
  ],
})
export class SharedLegacyLoggerModule {
  public static forRoot(config: LoggerConfig): ModuleWithProviders<SharedLegacyLoggerModule> {
    return {
      ngModule: SharedLegacyLoggerModule,
      providers: [
        {
          provide: LoggerConfigService,
          useValue: config,
        },
      ],
    };
  }
}
