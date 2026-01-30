import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SchedulesEffects } from './+state/schedules.effects';
import { SchedulesApiService } from './api-services/schedules-api.service';
import * as fromSchedules from './+state/schedules.reducer';
import { SignalREffects } from 'ngrx-signalr-core';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { SharedContentListManagementDataAccessModule } from '@hcworkspace/shared/content/list-management/data-access';

@NgModule({
  imports: [
    CommonModule,
    SharedContentListManagementDataAccessModule,
    StoreModule.forFeature(fromSchedules.SCHEDULES_FEATURE_KEY, fromSchedules.reducer,{
      initialState: fromSchedules.initialState,
    }),
    EffectsModule.forFeature([
      SchedulesEffects,
      SignalREffects,
    ]),
  ],
  providers: [
    SchedulesApiService,
    { provide: SchedulesApi, useExisting: SchedulesApiService },
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedSchedulesDataAccessModule {}