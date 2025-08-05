import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { LayersEffects } from './+state/layers.effects';
import { LayersFacade } from './+state/layers.facade';
import * as fromLayers from './+state/layers.reducer';
import { AnnotationLayersApiService } from './api-services/annotation-layers-api.service';
import { LayersConfig } from './config/layersConfig';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromLayers.LAYERS_FEATURE_KEY, fromLayers.reducer),
    EffectsModule.forFeature([LayersEffects]),
    TranslocoModule,
  ],
  providers: [LayersFacade],
})
export class SharedLayersDataAccessModule {
  static forRoot(config: LayersConfig): ModuleWithProviders<SharedLayersDataAccessModule> {
    return {
      ngModule: SharedLayersDataAccessModule,
      providers: [
        { provide: LayersConfig, useValue: config },
        {
          provide: TRANSLOCO_SCOPE,
          useFactory: featureScopeFactory,
          multi: true,
        },
        { provide: AnnotationLayersApi, useExisting: AnnotationLayersApiService },
      ],
    };
  }
}
