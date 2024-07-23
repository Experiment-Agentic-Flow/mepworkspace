import { Observable } from 'rxjs';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';

/**
 * `AnnotationLayersApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class AnnotationLayersApi {
  
  /*
  * Returns all layers sorted alphabetically
  */
  abstract layers$: Observable<LayerNode[]>;
}