import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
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
import { DrawingsApi, VersionDrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { VersionDrawingsEffects } from './+state/version-drawings/version-drawings.effects';
import { initialVersionDrawingsState, VERSION_DRAWINGS_FEATURE_KEY, versionDrawingsReducer } from './+state/version-drawings/version-drawings.reducer';
import { version } from 'fabric/fabric-impl';
import { VersionDrawingsApiService } from './api-services/version-drawings-api.service';
import { SignalREffects } from 'ngrx-signalr-core';
import { initialVersionDrawingsSignalRState, VERSION_DRAWINGS_SIGNALR_FEATURE_KEY, versionDrawingsSignalRReducer } from './+state/version-drawings-signalr/version-drawings-signalr.reducer';
import { VersionDrawingsSignalREffects } from './+state/version-drawings-signalr/version-drawings-signalr.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(DRAWINGS_FEATURE_KEY, drawingsReducer, { initialState: drawingsInitialState }),
    StoreModule.forFeature(UNSYNCED_DRAWINGS_FEATURE_KEY, unSyncedDrawingsReducer, {
      initialState: initialUnSyncedDrawingsState,
    }),
    StoreModule.forFeature(VERSION_DRAWINGS_FEATURE_KEY, versionDrawingsReducer, { initialState: initialVersionDrawingsState }),
    StoreModule.forFeature(VERSION_DRAWINGS_SIGNALR_FEATURE_KEY, versionDrawingsSignalRReducer, { initialState: initialVersionDrawingsSignalRState }),
    EffectsModule.forFeature([DrawingsEffects, PublishDrawingsEventsEffects, VersionDrawingsEffects, VersionDrawingsSignalREffects]),
  ],
  providers: [
    { provide: DrawingsApi, useExisting: DrawingsApiService },
    { provide: VersionDrawingsApi, useExisting: VersionDrawingsApiService }
  ]
})
export class SharedDrawingsDataAccessModule {}
