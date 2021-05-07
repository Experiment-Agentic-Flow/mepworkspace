import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawingsDataAccessConfig } from './config/drawings-data-access.config';
import { StoreModule } from '@ngrx/store';
import { drawingsReducer, DRAWINGS_FEATURE_KEY, initialState as drawingsInitialState } from './+state/drawings.reducer';
import { EffectsModule } from '@ngrx/effects';
import { DrawingsEffects } from './+state/drawings.effects';
import { AzureSignalRService } from './services/azure-signalr.service';


@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(DRAWINGS_FEATURE_KEY, drawingsReducer, { initialState: drawingsInitialState }),
    EffectsModule.forFeature([DrawingsEffects]),
  ]
})
export class SharedDrawingsDataAccessModule {
  static forRoot(config: DrawingsDataAccessConfig): ModuleWithProviders<SharedDrawingsDataAccessModule> {
    return {
      ngModule: SharedDrawingsDataAccessModule,
      providers: [
        { provide: DrawingsDataAccessConfig, useValue: config },
        { provide: AzureSignalRService }
      ]
    };
  }
}
