import { Injectable } from '@angular/core';
import { Observable, EMPTY } from 'rxjs';
import { map, take, expand, toArray } from 'rxjs/operators';
import { DiscoveryDataAccessConfig } from '../config/discovery-data-access.config';
import { DiscoveryDataFilter } from '../models/discovery-data-filter.model';
import { DiscoveryItemViewModel } from '../models/discovery-item-view.model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { AccubidData, TopazItemResponse, TopazMultipleItemResponse, TopazSearchResponse, TradeServiceData } from '../models/topaz-responses.model';

@Injectable({
  providedIn: 'root',
})
export class DiscoverySearchService {
  constructor(private config: DiscoveryDataAccessConfig, private httpClient: HttpClient) {}

  getItemDetails(itemId: string, isNoToasterOnError: boolean = false): Observable<DiscoveryItemViewModel> {
    return this.httpClient
      .get<TopazItemResponse>(`${this.config.topazDiscoveryURI}/Components/${itemId}`)
      .pipe(map((topazItem) => this.mapTopazResponseToViewModel(topazItem)));
  }

  getMultipleItemsDetails(itemIds: string[]) {
    return this.httpClient
      .post<TopazMultipleItemResponse>(`${this.config.topazDiscoveryURI}/Components`, { ComponentIds: itemIds} )
      .pipe(map((multiItemResponse) => multiItemResponse.items.map(topazItem => this.mapTopazResponseToViewModel(topazItem))));
  }

  search(searchConfig: DiscoveryDataFilter): Observable<DiscoveryItemViewModel[]> {
    return this.doSearchRequests(searchConfig).pipe(
      take(1),
      map((searchResults) => searchResults.map((item) => this.mapTopazResponseToViewModel(item)))
    );
  }

  doSearchRequests(searchConfig: DiscoveryDataFilter): Observable<TopazItemResponse[]> {
    return this.doRequest<TopazSearchResponse>(searchConfig).pipe(
      expand((httpResponse) => {
        // Guard for a 204 response which happens if:
        // 1. we request a page that doesn't exist (edge case comment below)
        // 2. this is the initial search request and search matched no results
        // ** NOTE ** this httpResponse will still be added to the accumulated responses, with body set to null -- this is handled in the map below
        if (httpResponse.status === 204) {
          return EMPTY;
        }

        // Topaz removed totalPages and totalItems in response, so we need to compare number of items in response with the page size
        // If itemCount less than pageSize, we're done, but if itemCount == pageSize, do another request
        // Edge case: if total results is exactly divisible by page size, we might request a non-existent page (but we will get a 204, see above)
        if (httpResponse.body.itemCount < httpResponse.body.pageSize) {
          return EMPTY;
        }

        if (httpResponse.body.itemCount === httpResponse.body.pageSize) {
          searchConfig.pageNumber++;
          return this.doRequest<TopazSearchResponse>(searchConfig);
        }

        // Else: complete the expand()
        return EMPTY;

        // This is how our requests worked when topaz had the totalPages in the response
        // Leaving this here if/when totalPages is re-implemented ; this will replace two of the if-clauses above
        // if (httpResponse.body.pageNumber < httpResponse.body.totalPages) {
        //   searchConfig.pageNumber++;
        //   return this.doRequest<TopazSearchResponse>(searchConfig);
        // }
      }),
      toArray(),
      map((httpResponses: HttpResponse<TopazSearchResponse>[]) => {
        // If there was a 204 response we'll have a response object with a null body, need to exclude it
        const filtered = httpResponses.filter((r) => !!r.body);
        return [].concat(...filtered.map((r) => r.body.items));
      })
    );
  }

  doRequest<T>({ searchWords, pageNumber, pageSize, sort, continent }): Observable<HttpResponse<TopazSearchResponse>> {
    const url = `${this.config.topazDiscoveryURI}/Components?Continent=NA&pageNumber=${pageNumber}&pageSize=${pageSize}&sort[property]=name&sort[direction]=0&searchText=${searchWords}&searchMode=AND`;
    return this.httpClient.get<TopazSearchResponse>(url, { observe: 'response' });
  }

  mapTopazResponseToViewModel(topazItem: TopazItemResponse): DiscoveryItemViewModel {
    const mappedData = <DiscoveryItemViewModel>{};

    if (topazItem) {
      mappedData.id = topazItem.componentId;
      mappedData.fittingEntryID = topazItem.componentId;
      mappedData.manufacturerName = this.getValueAsTranslatedString(topazItem.product.manufacturerName);
      mappedData.longDescription = this.getValueAsTranslatedString(topazItem.product.description);
      mappedData.size = this.determineSize(topazItem.componentName);
      mappedData.itemType = this.getValueAsTranslatedString(topazItem.product.class);
      mappedData.product = this.getValueAsTranslatedString(topazItem.product.name);
      mappedData.measureType = this.getValueAsTranslatedString(topazItem.attributes.measureType);
      mappedData.productLine = topazItem.product.line;
      mappedData.productType = topazItem.product.type;
      mappedData.materialName = topazItem.attributes.material;
      mappedData.componentGroup = topazItem.componentGroup;


      // Topaz V3: usaArticleNumber and canArticleNumber were consolidated into catalogNumber
      // TODO: consolidate these in the view model and content data providers
      mappedData.usCatalogueNumber = topazItem.references.catalogNumber;
      mappedData.canCatalogueNumber = topazItem.references.catalogNumber;

      const accubidIndex = topazItem.contributors.findIndex((c) => c.provider == 'accubid');
      //console.log(accubidIndex);
      if (accubidIndex > -1) {
        topazItem.accubid = topazItem.contributors[accubidIndex].data as AccubidData;

        // Note: occasionally accubid data is missing labor, eg, LT350 Connector - Liquidtight Malleable
        mappedData.trimbleLabor = topazItem.accubid.accubidLabor;
        mappedData.laborUnit = topazItem.accubid.uom?.trim();
        mappedData.laborQuantity = topazItem.accubid.uomQuantity;
      }

      const traserIndex = topazItem.contributors.findIndex((c) => c.provider == 'traser');
      if (traserIndex > -1) {
        //topazItem.traser = (topazItem.contributors[traserIndex].data as any) as TradeServiceData;
        topazItem.traser = topazItem.contributors[traserIndex].data as TradeServiceData;

        // Topaz V3: usaColumn3Price and canColumn3Price were consolidated into column3Price
        // TODO: consolidate these in the view model and content data providers
        mappedData.usPrice = topazItem.traser.column3Price;
        mappedData.canPrice = topazItem.traser.column3Price;
        mappedData.netPrice = topazItem.traser.column3Price; // FYI in Topaz V2 netPrice was mappepd from usaColumn3Price
        mappedData.pricePerUnit = topazItem.traser.uom?.trim();
        mappedData.priceQuantity = topazItem.traser.uomQuantity;
        mappedData.currency = topazItem.traser.currency;
      }
      // HON-5341 if we did not get a unitOfMeasurequantity try to fall-back on accubid uomQuantity
      // This may or may not be valuable -- if there is no unitOfMeasurequantity there may not be any pricing either
      const uoms = { E: 1, C: 100, M: 1000 };
      if (!mappedData.pricePerUnit && !!mappedData.laborUnit) {
        if (mappedData.laborUnit in uoms) {
          mappedData.pricePerUnit = uoms[mappedData.laborUnit].toString();
        }
      }
      if (mappedData.pricePerUnit in uoms) {
        mappedData.pricePerUnit = uoms[mappedData.pricePerUnit].toString();
      }

      // Topaz contains components that have a mismatch between the labor and material price uom quantity
      // Multiply up the smaller of the two in order to keep a single pricePerUnit divisor.
      // We will either need to support two different values here or have the data returned to be the same for both.
      if (topazItem.traser?.uom && topazItem.accubid?.uom) {
        const priceUoMQuantity = uoms[topazItem.traser.uom.trim()];
        const laborUoMQuantity = uoms[topazItem.accubid.uom.trim()];

        if (priceUoMQuantity < laborUoMQuantity) {
          const price = topazItem.traser.column3Price * (laborUoMQuantity / priceUoMQuantity);
          mappedData.usPrice = mappedData.canPrice = mappedData.netPrice = price;
          mappedData.pricePerUnit = laborUoMQuantity.toString();
        } else if (laborUoMQuantity < priceUoMQuantity) {
          const labor = topazItem.accubid.accubidLabor * (priceUoMQuantity / laborUoMQuantity);
          mappedData.trimbleLabor = labor;
          mappedData.pricePerUnit = priceUoMQuantity.toString();
        }
      }

      // Remove duplicated manufacturers (in some cases they appear like "John Deere - John Deere")
      if (!!mappedData.manufacturerName) {
        const splitManufacturer = mappedData.manufacturerName.split(' - ');
        if (splitManufacturer[0] === splitManufacturer[1]) {
          mappedData.manufacturerName = splitManufacturer[0];
        }
      }
    }

    return mappedData;
  }

  // HON-5341/HON-5949 Convert pricePerUnit value like "1.0000" to "1" but don't modify value like "1.2"
  formatPricePerUnit(pricePerUnit: string): string {
    const converted = Number(pricePerUnit);
    return Number.isNaN(converted) ? pricePerUnit : converted.toString();
  }

  // We have seen some items returned from Topaz with componentName all caps string "NULL"
  determineSize(componentName: string): string {
    return componentName && componentName !== 'NULL' ? componentName : 'No Size';
  }

  // TODO: Seems to be relic from Topaz V1/V2, can likely go away but need to confirm
  getValueAsTranslatedString(value: any): string {
    if (!value || typeof value === 'string') {
      return value;
    } else {
      return value.master || value.en || '';
    }
  }
}
