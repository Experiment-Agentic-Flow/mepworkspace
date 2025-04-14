import { Injectable } from '@angular/core';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { LayersFacade } from '../+state/layers.facade';

/**
 * Implements the `AnnotationLayersApi` interface that provides access to AnnotationLayers related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the `AnnotationLayersApi`. It is not intended to be used
 * directly. Consumers should instead inject the `AnnotationLayersApi` abstract type
 */
@Injectable({ providedIn: 'root' })
export class AnnotationLayersApiService implements AnnotationLayersApi {
  readonly layers$ = this.layersFacade.layers$;

  readonly activeLayerId = this.layersFacade.activeLayerId;

  readonly isManageLayersVisible$ = this.layersFacade.isManageLayersVisible$;

  constructor(private layersFacade: LayersFacade) {}

  toggleManageLayers() {
    this.layersFacade.toggleManageLayerSlider(!this.layersFacade.isManageLayersVisible());
  }
}
