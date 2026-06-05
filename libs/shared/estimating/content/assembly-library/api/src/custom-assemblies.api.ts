import { Observable } from 'rxjs';
import { DiscoveryItemResponse } from '@hcworkspace/shared/estimating/content/topaz/model';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Signal } from '@angular/core';
import { AssemblyResponse } from '@hcworkspace/shared/estimating/content/assembly-library/model';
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

  /** Dispatch a request to load a single assembly by id into the store */
  abstract loadAssemblyById(assemblyId: string): void;

  /** The assembly most recently loaded by loadAssemblyById */
  abstract linkedAssembly: Signal<AssemblyResponse | null | undefined>;

  /** True while loadAssemblyById is in flight */
  abstract linkedAssemblyLoading: Signal<boolean>;
}
