import { Observable } from 'rxjs';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

/**
 * `MepGridViewsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class MepGridViewsApi {
  /**
   * action when grid view is saved successfully
   */
  saveMepGridViewSuccess$: Observable<View>;
}