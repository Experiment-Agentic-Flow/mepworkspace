import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SharedGraphicalTakeoffEffects } from './+state/shared-graphical-takeoff.effects';
import { SharedGraphicalTakeoffFacade } from './+state/shared-graphical-takeoff.facade';
import * as fromSharedGraphicalTakeoff from './+state/shared-graphical-takeoff.reducer';
import { featureScopeFactory } from './transloco.scope';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromSharedGraphicalTakeoff.SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY,
      fromSharedGraphicalTakeoff.sharedGraphicalTakeoffReducer
    ),
    EffectsModule.forFeature([SharedGraphicalTakeoffEffects]),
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
  ],
})
export class SharedEstimatingGraphicalTakeoffDataAccessModule {}
