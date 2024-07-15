import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { DrawingsEffects } from './+state/drawings.effects';
import { DRAWINGS_FEATURE_KEY, initialState as drawingsInitialState, drawingsReducer } from './+state/drawings.reducer';
import { PublishDrawingsEventsEffects } from './+state/producers/publish-drawings-events.effects';
import {
  UNSYNCED_DRAWINGS_FEATURE_KEY,
  initialUnSyncedDrawingsState,
  unSyncedDrawingsReducer,
} from './+state/unsynced-drawings.reducer';
import { DrawingsApiService } from './api-services/drawings-api.service';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { VersionDrawingsEffects } from './+state/version-drawings.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(DRAWINGS_FEATURE_KEY, drawingsReducer, { initialState: drawingsInitialState }),
    StoreModule.forFeature(UNSYNCED_DRAWINGS_FEATURE_KEY, unSyncedDrawingsReducer, {
      initialState: initialUnSyncedDrawingsState,
    }),
    EffectsModule.forFeature([DrawingsEffects, PublishDrawingsEventsEffects, VersionDrawingsEffects]),
  ],
  providers: [{ provide: DrawingsApi, useExisting: DrawingsApiService }]
})
export class SharedDrawingsDataAccessModule {}
