import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SharedGraphicalTakeoffEffects } from './+state/shared-graphical-takeoff.effects';
import { SharedGraphicalTakeoffFacade } from './+state/shared-graphical-takeoff.facade';
import * as fromSharedGraphicalTakeoff from './+state/shared-graphical-takeoff.reducer';
import { SharedGraphicalTakeoffApiService } from './api-services/shared-graphical-takeoff.api-service';
import { SharedGraphicalTakeoffFrameworkEffects } from './framework/+state/shared-graphical-takeoff-framework.effects';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromSharedGraphicalTakeoff.SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY,
      fromSharedGraphicalTakeoff.sharedGraphicalTakeoffReducer
    ),
    EffectsModule.forFeature([SharedGraphicalTakeoffEffects, SharedGraphicalTakeoffFrameworkEffects]),
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  providers: [
    SharedGraphicalTakeoffFacade,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: SharedGraphicalTakeoffApi, useExisting: SharedGraphicalTakeoffApiService },
  ],
})
export class SharedEstimatingGraphicalTakeoffDataAccessModule {}
