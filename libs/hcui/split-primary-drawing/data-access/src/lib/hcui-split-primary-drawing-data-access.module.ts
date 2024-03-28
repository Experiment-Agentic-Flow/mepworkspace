import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import {
  SPLIT_PRIMARY_DRAWING_FEATURE_KEY,
  primaryDrawingReducer,
  initialState,
} from './+state/split-primary-drawing.reducer';
import { EffectsModule } from '@ngrx/effects';
import { SplitPrimaryDrawingBroadcastEffects } from './+state/split-primary-drawing-broadcast.effects';
import { featureScopeFactory } from './transloco.scope';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { SplitPrimaryDrawingApi } from '@hcworkspace/hcui/split-primary-drawing/api';
import { SplitPrimaryDrawingApiService } from './api-services/split-primary-drawing-api.service';


@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SPLIT_PRIMARY_DRAWING_FEATURE_KEY, primaryDrawingReducer, {
      initialState: initialState,
    }),
    EffectsModule.forFeature([SplitPrimaryDrawingBroadcastEffects]),
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    { provide: SplitPrimaryDrawingApi, useExisting: SplitPrimaryDrawingApiService }
  ],
})
export class HcuiSplitPrimaryDrawingDataAccessModule {}
