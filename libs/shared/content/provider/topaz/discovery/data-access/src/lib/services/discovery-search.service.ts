import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ClassificationsResponse, SearchResponse } from '@hcworkspace/shared/content/provider/model';
import {
  AccubidData, DiscoveryItemResponse,
  DiscoveryItemViewModel,
  DiscoveryResultFilterResponse,
  DiscoverySearchFilter,
  TopazMultipleItemResponse,
  TraserData
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DiscoveryDataAccessConfig } from '../config/discovery-data-access.config';

@Injectable({
  providedIn: 'root',
})
export class DiscoverySearchService {
  constructor(private config: DiscoveryDataAccessConfig, private httpClient: HttpClient) {}

  componentClassifications(classification: string, searchOptions: DiscoverySearchFilter) {
    const url = `${this.config.topazDiscoveryURI}/productClassifications?classifyBy=${classification}`;
    return this.httpClient.post<ClassificationsResponse>(url, searchOptions);
  }

  search(
    pageNumber: number,
    pageSize: number,
    searchOptions: DiscoverySearchFilter
  ): Observable<SearchResponse<DiscoveryItemResponse>> {
    pageSize = pageSize > 100 ? 100 : pageSize;
    const url = `${this.config.topazDiscoveryURI}/componentSearches?pageNumber=${pageNumber}&pageSize=${pageSize}`;
    return this.httpClient.post<SearchResponse<DiscoveryItemResponse>>(url, searchOptions);
  }

  getResultFilters(
    fields: Array<string>,
    searchOptions: DiscoverySearchFilter
  ): Observable<DiscoveryResultFilterResponse> {
    const url = `${this.config.topazDiscoveryURI}/componentFilters?fields=${fields}`;
    return this.httpClient.post<DiscoveryResultFilterResponse>(url, searchOptions);
  }

  getItemDetails(itemId: string): Observable<DiscoveryItemResponse> {
    return this.httpClient.get<DiscoveryItemResponse>(`${this.config.topazDiscoveryURI}/Components/${itemId}`);
  }

  getMultipleItemsDetails(itemIds: string[]) {
    return this.httpClient
      .post<TopazMultipleItemResponse>(`${this.config.topazDiscoveryURI}/Components`, { ComponentIds: itemIds })
      .pipe(
        map((multiItemResponse) =>
          multiItemResponse.items.map((topazItem) => discoveryItemMapper.mapToDiscoveryItem(topazItem))
        )
      );
  }

  mapTopazResponseToViewModel(topazItem: DiscoveryItemResponse): DiscoveryItemViewModel {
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

      const accubidIndex = topazItem.contributors?.findIndex((c) => c.provider == 'accubid');
      //console.log(accubidIndex);
      if (accubidIndex > -1) {
        topazItem.accubid = topazItem.contributors[accubidIndex].data as AccubidData;

        // Note: occasionally accubid data is missing labor, eg, LT350 Connector - Liquidtight Malleable
        mappedData.trimbleLabor = topazItem.accubid.accubidLabor;
        mappedData.laborUnit = topazItem.accubid.uom?.trim();
        mappedData.laborQuantity = topazItem.accubid.uomQuantity;
      }

      const traserIndex = topazItem.contributors?.findIndex((c) => c.provider == 'traser');
      if (traserIndex > -1) {
        //topazItem.traser = (topazItem.contributors[traserIndex].data as any) as TradeServiceData;
        topazItem.traser = topazItem.contributors[traserIndex].data as TraserData;

        // Topaz V3: usaColumn3Price and canColumn3Price were consolidated into column3Price
        // TODO: consolidate these in the view model and content data providers
        mappedData.usPrice = topazItem.traser.column3Price;
        mappedData.canPrice = topazItem.traser.column3Price;
        mappedData.netPrice = topazItem.traser.column3Price; // FYI in Topaz V2 netPrice was mappepd from usaColumn3Price
        mappedData.pricePerUnit = topazItem.traser.uom?.trim();
        mappedData.priceQuantity = topazItem.traser.uomQuantity;
        mappedData.currency = topazItem.traser.currency;
      }
      // HON-5341 if we did not get fnetpricea unitOfMeasurequantity try to fall-back on accubid uomQuantity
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
      const sources = [];
      if(topazItem.references.internalSources?.find(src => src === "BuildingData") !== undefined) {
        sources.push("buildingData");
      }
      if(topazItem.contributors?.find(cont => cont.provider === "materia") !== undefined) {
        sources.push("materia");
      }
      mappedData.modelSources = sources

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
