import { Injectable, Inject } from '@angular/core';
import { Observable, of, combineLatest } from 'rxjs';
import { map, take, switchMap, flatMap, tap, concatMap } from "rxjs/operators";
import { TopazDataAccessConfig } from '../config/topaz-data-access.config';
import { TopazDataFilter } from '../models/topaz-data-filter.model';
import { TopazSearchResultsViewModel } from '../models/topaz-search-view.model';
import { HttpClient } from '@angular/common/http';
import { TOPAZ_STRINGS } from '../config/topaz-strings';

@Injectable({
  providedIn: 'root'
})
export class TopazSearchService {
  constructor(
    @Inject(TopazDataAccessConfig) private config: TopazDataAccessConfig,
    private httpClient: HttpClient
  ) { }

  search(searchTerm: TopazDataFilter): Observable<TopazSearchResultsViewModel[]> {
    return combineLatest([this.getAllEntitiesByType(TOPAZ_STRINGS.PRODUCTLINE), this.searchHttpRequest(searchTerm)])
      .pipe(
        take(1),
        map(([productLines, searchResults]) => {
          let x = 0
          const mappedDataList = [];
          let productLinesList = [];

          if (productLines && productLines.data) {
            productLinesList = productLines.data;
          }

          searchResults.data.forEach(item => {
            const mappedData = this.mapTopazToSearchResultViewModel(item);
            const productLine = productLinesList.find(element => element.id === mappedData.productLineId)

            if (productLine && productLine.attributeSets && productLine.attributeSets.length > 0 && productLine.attributeSets[0]) {
              mappedData.productLine = productLine.attributeSets[0].data.name;
            }
            mappedDataList[x] = mappedData;
            x++;
          });
          return mappedDataList;
        })
      );
  }

  private searchHttpRequest(searchTerm: TopazDataFilter): Observable<any> {
    const url = `${this.config.topazURI}/Entities?count=${searchTerm.recordCount}&offset=${searchTerm.startRecordIndex}&searchterms=${searchTerm.searchWords}&backend=${this.config.topazDB}`;

    return this.httpClient
      .get<any[]>(url);
  }

  getAllManufacturersForElectricalContent(): Observable<any> {
    const url = `${this.config.topazURI}/Entities?&query=item.metadata.typeName==${TOPAZ_STRINGS.COMMON_MANUFACTURER}&backend=${this.config.topazDB}`;

    return this.httpClient
      .get<any[]>(url)
  }

  getAllEntitiesByType(typeName): Observable<any> {
    const url = `${this.config.topazURI}/Entities?&query=item.metadata.typeName==${typeName}&backend=${this.config.topazDB}`;

    return this.httpClient
      .get<any[]>(url)
  }

  getManufacturerDetails(manufacturerId: string): Observable<any> {
    return this.httpClient
      .get<any>(`${this.config.topazURI}/Entities/${manufacturerId}?backend=${this.config.topazDB}`);
  }

  getEntityDetails(entityId: string): Observable<any> {
    return this.httpClient
      .get<any>(`${this.config.topazURI}/Entities/${entityId}?backend=${this.config.topazDB}`);
  }

  getItemDetails(itemId: string): Observable<TopazSearchResultsViewModel> {

    return this.httpClient.get<any>(`${this.config.topazURI}/Entities/${itemId}?backend=${this.config.topazDB}`).pipe(

      concatMap(itemDetails => {

        const mappedData = this.mapTopazToSearchResultViewModel(itemDetails);

        return this.getEntityDetails(mappedData.productLineId).pipe(
          map(productLineDetails => {
            mappedData.productLine = this.getValueAsTranslatedString(productLineDetails.attributeSets[0].data.name);
            return mappedData;
          }));
      }));

  }

  private mapTopazToSearchResultViewModel(topazItem): TopazSearchResultsViewModel {
    const mappedData = <TopazSearchResultsViewModel>{}

    if (topazItem) {
      mappedData.fittingEntryID = topazItem.id;

      if (topazItem.attributeSets) {
        topazItem.attributeSets.forEach(attributeSet => {
          if (attributeSet.data) {
            if (attributeSet.data.typeName === TOPAZ_STRINGS.COMMON_PRODUCT) {
              mappedData.manufacturerName = this.getValueAsTranslatedString(attributeSet.data.manufacturerName);
              mappedData.longDescription = this.getValueAsTranslatedString(attributeSet.data.description);
              mappedData.size = attributeSet.data.name ? attributeSet.data.name.replace(/"/g, "") : "No Size";
              mappedData.usCatalogueNumber = this.getValueAsTranslatedString(attributeSet.data.usaArticleNumber);
              mappedData.canCatalogueNumber = this.getValueAsTranslatedString(attributeSet.data.canArticleNumber);
              mappedData.itemType = this.getValueAsTranslatedString(attributeSet.data.productClass);
              mappedData.product =  mappedData.itemType;
              mappedData.productLineId = attributeSet.data.productLine;
              mappedData.measureType = this.getValueAsTranslatedString(attributeSet.data.measureType);   
            }
            
            if (attributeSet.data.typeName === TOPAZ_STRINGS.LABOR_ACCUBID) {
              mappedData.trimbleLabor = attributeSet.data.accubidLabor;
              mappedData.laborUnit = attributeSet.data.uom;

            }
            
            if (attributeSet.data.typeName === TOPAZ_STRINGS.TRADE_SERVICE) {
              mappedData.usPrice = attributeSet.data.usaColumn3Price;
              mappedData.canPrice = attributeSet.data.canColumn3Price;
              mappedData.priceUnit = attributeSet.data.unitOfMeasure;
              mappedData.netPrice = attributeSet.data.usaColumn3Price;
              mappedData.unitPrice = attributeSet.data.unitPrice;
            }
          }

        });
      }
    }

    return mappedData;

  }

  private getValueAsTranslatedString(value: any): string{
    if (!value || typeof value === 'string'){
      return value;
    }
    else{
      return value.master || value.en || "";
    }
  }
  

}

