import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SchedulesEffects } from './+state/schedules.effects';
import { SCHEDULES_FEATURE_KEY, schedulesReducer } from './+state/schedules.reducer';
import { SchedulesApiService } from './api-services/schedules-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SCHEDULES_FEATURE_KEY, schedulesReducer),
    EffectsModule.forFeature([SchedulesEffects]),
  ],
  providers: [SchedulesApiService],
})
export class SharedSchedulesDataAccessModule {}