import { Injectable } from '@angular/core';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
} from '@hcworkspace/shared/content-search/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { Observable, throwError } from 'rxjs';
import { catchError, map, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { DiscoveryItem } from '../models/discovery-item.model';
import { AccubidData, DiscoveryItemResponse, TraserData } from '../models/discovery-responses.model';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '../shared-content-provider-topaz-discovery-data-access.module';

@Injectable({ providedIn: SharedContentProviderTopazDiscoveryDataAccessModule })
export class DiscoverySearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;

  private isSplitPriceLaborEnabled = false;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private stateService: StateService,
    private toastService: MepToastService
  ) {
    this.stateService.isSplitPriceLaborEnabled$.subscribe((enabled) => (this.isSplitPriceLaborEnabled = enabled));
  }

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    return this.discoverySearchService
      .search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize, pagedSearchParams.searchTerm)
      .pipe(
        map((response) => {
          const discoverySearchResults: PagedSearchResults = {
            totalCount: response.totalItems,
            data: response.items.map((item) => ({ ...this.mapToDiscoveryItem(item) })),
          };

          return discoverySearchResults;
        }),
        catchError((error) => {
          if (error.status === 400) {
            this.toastService.error(error.error.errors[''][0]);
          }

          return throwError(error);
        })
      );
  }

  mapToDiscoveryItem(response: DiscoveryItemResponse): DiscoveryItem {
    const discoveryItem = new DiscoveryItem();
    discoveryItem.catalogNumber = response.references.catalogNumber;
    discoveryItem.id = response.componentId;
    discoveryItem.itemType = response.product.class;
    discoveryItem.itemDescription = response.product.description;
    discoveryItem.manufacturerName = response.product.manufacturerName;
    discoveryItem.measureType = response.attributes.measureType;
    discoveryItem.size = this.determineSize(response.componentName);

    const priceLaborDetail = this.determinePriceLaborDetail(response);
    discoveryItem.laborHours = priceLaborDetail.laborHours;
    discoveryItem.laborQuantity = priceLaborDetail.laborQuantity;
    discoveryItem.priceQuantity = priceLaborDetail.priceQuantity;
    discoveryItem.priceLaborUnit = priceLaborDetail.priceLaborUnit;
    discoveryItem.unitPrice = priceLaborDetail.unitPrice;

    return discoveryItem;
  }

  private determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' ? componentName : 'No Size';
  }

  private determinePriceLaborDetail(response: DiscoveryItemResponse): {
    unitPrice: number;
    laborHours: number;
    priceQuantity: number;
    laborQuantity: number;
    priceLaborUnit: number;
  } {
    let unitPrice = 0;
    let laborHours = 0;
    let priceQuantity = 0;
    let laborQuantity = 0;
    let priceLaborUnit = 0;

    const traserData = response.contributors.find((contributor) => contributor.provider === 'traser')
      ?.data as TraserData;

    if (traserData) {
      unitPrice = traserData.column3Price;
      priceQuantity = traserData.uomQuantity;
    }

    const accubidData = response.contributors.find((contributor) => contributor.provider === 'accubid')
      ?.data as AccubidData;

    if (accubidData) {
      laborHours = accubidData.accubidLabor;
      laborQuantity = accubidData.uomQuantity;
    }

    if (!this.isSplitPriceLaborEnabled) {
      if (priceQuantity > 0 && laborQuantity > 0) {
        if (priceQuantity > laborQuantity) {
          laborHours = laborHours * (priceQuantity / laborQuantity);
          priceLaborUnit = priceQuantity;
        } else {
          unitPrice = unitPrice * (laborQuantity / priceQuantity);
          priceLaborUnit = laborQuantity;
        }
      } else if (priceQuantity > 0) {
        priceLaborUnit = priceQuantity;
      } else {
        priceLaborUnit = laborQuantity;
      }

      priceQuantity = laborQuantity = 0;
    }

    return {
      unitPrice,
      laborHours,
      priceQuantity,
      laborQuantity,
      priceLaborUnit,
    };
  }
}
