import { Injectable } from '@angular/core';
import { Observable, EMPTY, of } from 'rxjs';
import { map, take, expand, toArray } from 'rxjs/operators';
import { TopazDataAccessConfig } from '../config/topaz-data-access.config';
import { TopazDataFilter } from '../models/topaz-data-filter.model';
import { TopazItemViewModel } from '../models/topaz-item-view.model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { TopazItemResponse, TopazSearchResponse } from '../models/topaz-responses.model';

@Injectable({
  providedIn: 'root',
})
export class TopazSearchService {
  constructor(private config: TopazDataAccessConfig, private httpClient: HttpClient) {}

  getItemDetails(itemId: string): Observable<TopazItemViewModel> {
    return this.httpClient
      .get<TopazItemResponse>(`${this.config.topazURI}/Components/${itemId}`)
      .pipe(map((topazItem) => this.mapTopazResponseToViewModel(topazItem)));
  }

  search(searchConfig: TopazDataFilter): Observable<TopazItemViewModel[]> {
    return this.doSearchRequests(searchConfig).pipe(
      take(1),
      map((searchResults) => searchResults.map((item) => this.mapTopazResponseToViewModel(item)))
    );
  }

  //at the moment this is mock data, swap for real uri when service endpoints are available
  getMulitpleItemsDetails(itemIds: string[], isNoToasterOnError: boolean = false): Observable<TopazItemViewModel[]> {
    return of(
      [
        {
          componentId: "503a3d7a-ca50-4218-b2fb-6962ff7154ec",
          componentName: "3/4\"",
          catalogNumber: "SCH16B",
          productName: "1-Piece Strut Clamp - Zinc Plated",
          productLine: "Zinc Plated Steel Strut Clamps",
          productClass: "Clamps",
          productType: "1-Piece Strut Clamp",
          manufacturerName: "ERICO",
          description: "1-Piece Strut Clamp - Zinc Plated",
          material: "Steel",
          measureType: "Count",
          componentGroup: "Hangers",
          accubid: {
              description: "1-Piece Strut Clamp - Zinc Plated",
              attributes: "3/4\"",
              uom: "C",
              uomQuantity: 100,
              accubidLabor: "5.1000",
              accubidAdd25Percent: "6.375000",
              accubidAdd50Percent: "7.65000"
          },
          traser: {
              column3Price: "172.6200",
              listPrice: "172.6200",
              currency: "USD",
              priceEffectiveDate: "2019-12-04T00:00:00Z",
              priceStatus: "",
              uom: "C",
              uomQuantity: 100,
              packageType: "BX",
              packageUom: "EA",
              packageQuantity: "100.0000"
          }
        },
        {
            componentId: "c562041d-7894-4996-bba7-8d31b3f23459",
            componentName: "1-5/8\" D",
            catalogNumber: "B24-120-GLV",
            productName: "1-5/8\" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10' Lengths",
            productLine: "Pre-Galvanized Steel Strut & Fittings",
            productClass: "Metal Framing Channel",
            productType: "Solid Channel",
            manufacturerName: "B-Line",
            description: "1-5/8\" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10' Lengths",
            material: "Steel",
            measureType: "Length",
            componentGroup: "Hardware",
            accubid: {
                description: "1-5/8\" W Channel Solid - Steel Pre-Galvanized 14 Gauge 10' Lengths",
                attributes: "1-5/8\" D",
                uom: "C",
                uomQuantity: 100,
                accubidLabor: "10.0000",
                accubidAdd25Percent: "12.500000",
                accubidAdd50Percent: "15.00000"
            },
            traser: {
                column3Price: "488.0000",
                listPrice: "488.0000",
                currency: "USD",
                priceEffectiveDate: "2020-10-19T00:00:00Z",
                priceStatus: "",
                uom: "C",
                uomQuantity: 100,
                packageType: "PK",
                packageUom: "EA",
                packageQuantity: "500.0000"
            }
        },
        {
            componentId: "ec3b6a65-903c-4461-9c46-a9989d802429",
            componentName: "3/8-16 x 2-1/4\"",
            catalogNumber: "7410SD1",
            productName: "Stud (Wedge) Anchor - Plated Steel",
            productLine: "Plated Steel Anchors",
            productClass: "Anchors",
            productType: "Wedge Anchor",
            manufacturerName: "Powers Fasteners",
            description: "Stud (Wedge) Anchor - Plated Steel",
            material: "Steel",
            measureType: "Count",
            componentGroup: "Hardware",
            accubid: {
                description: "Stud (Wedge) Anchor - Plated Steel",
                attributes: "3/8-16 x 2-1/4\"",
                uom: "C",
                uomQuantity: 100,
                accubidLabor: "12.0000",
                accubidAdd25Percent: "15.000000",
                accubidAdd50Percent: "18.00000"
            },
            traser: {
                column3Price: "53.5754",
                listPrice: "53.5754",
                currency: "USD",
                priceEffectiveDate: "2020-08-01T00:00:00Z",
                priceStatus: "",
                uom: "C",
                uomQuantity: 100,
                packageType: "PK",
                packageUom: "EA",
                packageQuantity: "50.0000"
            }
        }
      ]).pipe(map((topazItems) => {
          return topazItems.map((topazItem) => this.mapTopazResponseToViewModel(<any>topazItem));
      }));
  }

  doSearchRequests(searchConfig: TopazDataFilter): Observable<TopazItemResponse[]> {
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

  doRequest<T>({ searchWords, pageNumber, pageSize }): Observable<HttpResponse<TopazSearchResponse>> {
    const url = `${this.config.topazURI}/Components?pageNumber=${pageNumber}&pageSize=${pageSize}&searchText=${searchWords}&searchMode=AND`;
    return this.httpClient.get<TopazSearchResponse>(url, { observe: 'response' });
  }

  mapTopazResponseToViewModel(topazItem: TopazItemResponse): TopazItemViewModel {
    const mappedData = <TopazItemViewModel>{};

    if (topazItem) {
      mappedData.id = topazItem.componentId;
      mappedData.fittingEntryID = topazItem.componentId;
      mappedData.manufacturerName = this.getValueAsTranslatedString(topazItem.manufacturerName);
      mappedData.longDescription = this.getValueAsTranslatedString(topazItem.description);
      mappedData.size = this.determineSize(topazItem.componentName);
      mappedData.itemType = this.getValueAsTranslatedString(topazItem.productClass);
      mappedData.product = this.getValueAsTranslatedString(topazItem.productClass);
      mappedData.measureType = this.getValueAsTranslatedString(topazItem.measureType);

      // Topaz V3: usaArticleNumber and canArticleNumber were consolidated into catalogNumber
      // TODO: consolidate these in the view model and content data providers
      mappedData.usCatalogueNumber = topazItem.catalogNumber;
      mappedData.canCatalogueNumber = topazItem.catalogNumber;
      if ('accubid' in topazItem) {
        // Note: occasionally accubid data is missing labor, eg, LT350 Connector - Liquidtight Malleable
        mappedData.trimbleLabor = topazItem.accubid.accubidLabor;
        mappedData.laborUnit = topazItem.accubid.uom?.trim();
        mappedData.laborQuantity = topazItem.accubid.uomQuantity;
      }

      if ('traser' in topazItem) {
        // Topaz V3: usaColumn3Price and canColumn3Price were consolidated into column3Price
        // TODO: consolidate these in the view model and content data providers
        mappedData.usPrice = topazItem.traser.column3Price;
        mappedData.canPrice = topazItem.traser.column3Price;
        mappedData.netPrice = topazItem.traser.column3Price; // FYI in Topaz V2 netPrice was mappepd from usaColumn3Price
        mappedData.pricePerUnit = topazItem.traser.uom?.trim();
        mappedData.priceQuantity = topazItem.traser.uomQuantity;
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
