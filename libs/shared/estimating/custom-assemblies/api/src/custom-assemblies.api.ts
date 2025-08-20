import { Observable } from 'rxjs';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Signal } from '@angular/core';
/**
 * `CustomAssembliesApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class CustomAssembliesApi {

  /**
   * Currently selected thumbnail drawing for AI Designations as an Observable.
   */
  aiDesignationsSelectedDrawing$:  Observable<Drawing | undefined>;

  /**
   * Currently selected thumbnail drawing for AI Designations as a signal.
   */
  aiDesignationsSelectedDrawing: Signal<Drawing | undefined>;

  /**
   * Return the list of DiscoveryItemResponse objects for the given item ids
   */
  abstract getTopazItemsDetails(itemIds: string[]): Observable<DiscoveryItemResponse[]>;

  /**
  * Return the list of ContentListItem objects for the given item ids
  */
  abstract getContentListItemsDetails(itemIds: string[]): Observable<ContentListItem[]>;


  /**
   *
   * @param show - Show or hide the AI Schedules preview panel
   */
  abstract onShowHideAISChedulesPreviewPanelClicked(): void;

  /**
   * Get the take-off count for a specific estimate and item
   * @param estimateId - The ID of the estimate
   * @param itemId - The ID of the item
   */
  abstract getTakeOffCount(estimateId: string, itemId: string): Observable<number>;
}
