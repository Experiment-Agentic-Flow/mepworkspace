import { Observable } from 'rxjs';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

/**
 * `CustomAssembliesApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class CustomAssembliesApi {
  /**
   * Return the list of DiscoveryItemResponse objects for the given item ids
   */
  abstract getTopazItemsDetails(itemIds: string[]): Observable<DiscoveryItemResponse[]>;

  /**
  * Return the list of ContentListItem objects for the given item ids
  */
  abstract getContentListItemsDetails(itemIds: string[]): Observable<ContentListItem[]>;

  /**
  * Returns the value of CT_AssemblyItemsEnhancements feature flag
  */
  abstract assemblyItemsEnhancements$: Observable<boolean>;

  /**
  * Return the list of content providers
  */
  abstract contentProviders$: Observable<ContentProvider[]>;

  /**
  * Return the selected customer ID
  */
  abstract selectedCustomerId$: Observable<string>;

  /**
  * Return the application settings
  */
  abstract applicationSettings$: Observable<ApplicationSettings>;

  /**
  * Return the value of the access3DViewer feature flag
  */
  abstract access3DViewer$: Observable<boolean>;

  /**
  * Return the value of the accessCraftTableEnabled feature flag
  */
  abstract accessCraftTableEnabled$: Observable<boolean>;

  /**
  * Return the value of the isAssembliesTakeoffEnabled feature flag
  */
  abstract isAssembliesTakeoffEnabled$: Observable<boolean>;
}