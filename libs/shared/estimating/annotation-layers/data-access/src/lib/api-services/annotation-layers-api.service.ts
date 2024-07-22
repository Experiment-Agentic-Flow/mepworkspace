import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { LayersFacade } from '../+state/layers.facade';


/**
 * `AutoRenameApiService`
 * Implements the AnnotationLayersApi interface that provides access to AnnotationLayers related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the AnnotationLayersApi. It is not intended to be used directly.
 * Consumers should instead inject the AnnotationLayersApi abstract type
 */
@Injectable({ providedIn: 'root' })
export class AnnotationLayersApiService implements AnnotationLayersApi {
  
  layers$: Observable<LayerNode[]>;

  constructor(private layersFacade: LayersFacade) {
    this.layers$ = this.layersFacade.layers$;
  }
}
