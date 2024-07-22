import { Observable } from 'rxjs';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';

/**
 * `DrawingViewsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingViewsApi {
  /**
   * List of all views for the currently selected estimate
   */
  allViews$: Observable<View[]>;

  /**
   * Boolean if views have been loaded for the currently selected estimate
   */
  loaded$: Observable<boolean>;
  static allViews$: any;

  /**
   * Loads all of the views for the specified estimate
   */
  abstract loadViewsForEstimate(estimateId: string);
}
