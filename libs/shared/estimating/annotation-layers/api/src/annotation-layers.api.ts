import { Signal } from '@angular/core';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Observable } from 'rxjs';

/**
 * `AnnotationLayersApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class AnnotationLayersApi {
  /*
   * Returns all layers sorted alphabetically
   */
  abstract layers$: Observable<LayerNode[]>;

  abstract activeLayerId: Signal<string>;

  abstract isManageLayersVisible$: Observable<boolean>;

  abstract toggleManageLayers(): void;
}
