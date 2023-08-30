import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { DrawingsEffects } from './+state/drawings.effects';
import { DRAWINGS_FEATURE_KEY, initialState as drawingsInitialState, drawingsReducer } from './+state/drawings.reducer';
import {
  UNSYNCED_DRAWINGS_FEATURE_KEY,
  initialUnSyncedDrawingsState,
  unSyncedDrawingsReducer,
} from './+state/unsynced-drawings.reducer';
import { DrawingsDataAccessConfig } from './config/drawings-data-access.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(DRAWINGS_FEATURE_KEY, drawingsReducer, { initialState: drawingsInitialState }),
    StoreModule.forFeature(UNSYNCED_DRAWINGS_FEATURE_KEY, unSyncedDrawingsReducer, {
      initialState: initialUnSyncedDrawingsState,
    }),
    EffectsModule.forFeature([DrawingsEffects]),
  ],
})
export class SharedDrawingsDataAccessModule {
  static forRoot(config: DrawingsDataAccessConfig): ModuleWithProviders<SharedDrawingsDataAccessModule> {
    return {
      ngModule: SharedDrawingsDataAccessModule,
      providers: [{ provide: DrawingsDataAccessConfig, useValue: config }],
    };
  }
}
