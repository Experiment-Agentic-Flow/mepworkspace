import { Injectable } from '@angular/core';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as TrimbleContentExplorerActions from '../+state/trimble-content-explorer/trimble-content-explorer.actions';
import { trimbleContentExplorerQuery } from '../+state/trimble-content-explorer/trimble-content-explorer.selectors';
import { ExtendedDiscoveryItem, TrimbleContentListItem } from '../models/trimble-content-list-item.model';
import { TrimbleContentExplorerHelperService } from '../service/trimble-content-explorer-helper-service/trimble-content-explorer-helper.service';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerApiService implements TrimbleContentExplorerApi {
  constructor(private store: Store, private trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService) {
    this.extendedData$ = store.select(trimbleContentExplorerQuery.getExtendedData);
    this.listId$ = store.select(trimbleContentExplorerQuery.getListId);
  }
  extendedData$: Observable<TrimbleContentListItem[]>;
  listId$: Observable<string>;

  getExtendedData(topazIds: string[]): void {
    this.store.dispatch(TrimbleContentExplorerActions.getExtendedData({ topazIds }));
  }

  updateContentItemsWithCustomProperties(contentItems: ContentItem[], laborUnit: LaborUnits): Promise<ContentItem[]> {
    return this.trimbleContentExplorerHelperService.updateContentItemsWithCustomProperties(contentItems, laborUnit)
  }

  updateDiscoveryItemsWithCustomProperties(items: DiscoveryItem[], laborUnit: LaborUnits): Promise<DiscoveryItem[]> {
    return this.trimbleContentExplorerHelperService.updateDiscoveryItemsWithCustomProperties(items, laborUnit)
   }

  extendDiscoveryItemsWithCustomProperties(topazData: DiscoveryItem[], needRefreshData: boolean, onFailureCallback?: () => void): Promise<ExtendedDiscoveryItem[]>{
    return this.trimbleContentExplorerHelperService.extendDiscoveryItemsWithCustomProperties(topazData, needRefreshData, onFailureCallback)
  }
}
