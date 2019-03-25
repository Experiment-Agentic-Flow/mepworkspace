import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { LOGS_FEATURE_KEY, initialState as logsInitialState, logsReducer } from './+state/logs.reducer';
import { LogsEffects } from './+state/logs.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(LOGS_FEATURE_KEY, logsReducer, { initialState: logsInitialState }),
    EffectsModule.forFeature([LogsEffects])
  ]
})
export class LoggerModule {}
