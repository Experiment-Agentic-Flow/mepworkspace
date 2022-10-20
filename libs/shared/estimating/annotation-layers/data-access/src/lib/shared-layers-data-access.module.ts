import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromLayers from './+state/layers.reducer';
import { LayersEffects } from './+state/layers.effects';
import { LayersFacade } from './+state/layers.facade';
import { LayersConfig } from './config/layersConfig';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromLayers.LAYERS_FEATURE_KEY, fromLayers.reducer),
    EffectsModule.forFeature([LayersEffects]),
  ],
  providers: [LayersFacade],
})
export class SharedLayersDataAccessModule {
  static forRoot(config: LayersConfig): ModuleWithProviders<SharedLayersDataAccessModule> {
    return {
      ngModule: SharedLayersDataAccessModule,
      providers: [{ provide: LayersConfig, useValue: config }],
    };
  }
}
