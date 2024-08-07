import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  ResultFilterCategory,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { discoveryItemMapper } from 'libs/shared/content/provider/topaz/discovery/util/src/lib/discovery-item.mapper';
import { TrimbleContentListItem } from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { filter, map, Observable, switchMap, take } from 'rxjs';

export class TrimbleLibrarySearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = true;

  constructor(
    private trimbleContentExplorerApi: TrimbleContentExplorerApi,
    private discoverySearchAdapter: DiscoverySearchAdapter
  ) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    let discoverySearchResults = this.discoverySearchAdapter.runPagedSearchQuery(pagedSearchParams);

    return discoverySearchResults.pipe(
      map((response) => response ?? { totalItems: 0, items: [] }),
      switchMap((response: PagedSearchResults) => {
        return this.setCustomProperties(response.data as DiscoveryItem[]).then((items) => {
          response.data = items;
          return response;
        });
      })
    );
  }

  private setCustomProperties(topazData: DiscoveryItem[]): Promise<DiscoveryItem[]> {
    const topazIds = topazData.map((item) => item.id);

    this.trimbleContentExplorerApi.getExtendedData(topazIds);

    return new Promise((resolve, reject) => {
      this.trimbleContentExplorerApi.extendedData$
        .pipe(
          filter((extendedData) => !!extendedData && extendedData.length > 0),
          take(1)
        )
        .subscribe((extendedData) => {
          const contentListItemsMap = this.createMapOfCustomItems(extendedData);

          const data = topazData.map((item) => {
            const foundExtendedAttributesItem = contentListItemsMap.get(item.id);

            return {
              ...item,
              unitPrice: foundExtendedAttributesItem?.itemProps.netPrice ?? item.unitPrice,
              laborHours: this.getLaborForItem(foundExtendedAttributesItem, item),
            };
          });

          return resolve(data);
        });
    });
  }

  private createMapOfCustomItems(items: TrimbleContentListItem[]): Map<string, TrimbleContentListItem> {
    const map = new Map<string, TrimbleContentListItem>();
    items.forEach((item) => {
      map.set(item.sourceIdentifier, item);
    });
    return map;
  }

  private getLaborForItem(extendedAttributesItem: TrimbleContentListItem, topazItem: DiscoveryItem): number {
    const topazItemLaborHours = topazItem.laborHours != null ? Number(topazItem.laborHours) : topazItem.laborHours; //laborHours is string in topaz;

    if (this.discoverySearchAdapter.laborUnits === LaborUnits.TrimbleLabor) {
      return extendedAttributesItem?.itemProps.customLabor ?? topazItemLaborHours;
    }
    return discoveryItemMapper.laborHoursFromLaborValue(
      topazItem.laborHours,
      topazItem.laborValues,
      this.discoverySearchAdapter.laborUnits
    );
  }

  loadResultFilters(
    searchText: string,
    categoryFilters?: SearchFilterCategory[]
  ): Observable<Array<ResultFilterCategory>> {
    return this.discoverySearchAdapter.loadResultFilters(searchText, categoryFilters);
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.discoverySearchAdapter.loadFilterCategories();
  }

  loadFilterSubCategories(
    categoryKey: string,
    categoryValue: any,
    parentCategories: SearchFilterCategory[]
  ): Observable<any[]> {
    return this.discoverySearchAdapter.loadFilterSubCategories(categoryKey, categoryValue, parentCategories);
  }
}
