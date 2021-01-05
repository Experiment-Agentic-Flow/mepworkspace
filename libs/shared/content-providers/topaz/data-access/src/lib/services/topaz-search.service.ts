import { Injectable, Inject } from '@angular/core';
import { Observable, of, combineLatest, EMPTY, BehaviorSubject } from 'rxjs';
import { map, take, concatMap, expand, toArray, switchMap } from "rxjs/operators";
import { TopazDataAccessConfig } from '../config/topaz-data-access.config';
import { TopazDataFilter } from '../models/topaz-data-filter.model';
import { TopazSearchResultsViewModel } from '../models/topaz-search-view.model';
import { HttpClient } from '@angular/common/http';
import { TOPAZ_STRINGS } from '../config/topaz-strings';

@Injectable({
  providedIn: 'root'
})
export class TopazSearchService {
  // force topaz to return the max results possible (128 per request) and use a realistic value in case topaz increases this limit
  RECORD_COUNT = 500;

  productLines$: Observable<any[]>;
  productLines: any[];
  productLinesLoaded: BehaviorSubject<boolean> = new BehaviorSubject(false);
  productLinesLoaded$ = this.productLinesLoaded.asObservable();

  constructor(
    @Inject(TopazDataAccessConfig) private config: TopazDataAccessConfig,
    private httpClient: HttpClient
  ) {

    this.productLines$ = this.productLinesLoaded$.pipe(
      switchMap((loaded) => {
        if (loaded) {
          return of(this.productLines);
        }
        else {
          return this.getAllEntitiesByType(TOPAZ_STRINGS.PRODUCTLINE).pipe(
            map((items) => {
              this.productLines = items;
              this.productLinesLoaded.next(true);
              return this.productLines;
            }));
        }
      }));
  }

  search(searchTerm: TopazDataFilter): Observable<TopazSearchResultsViewModel[]> {
    return combineLatest([this.productLines$, this.getAllItemsBySearchTerm(searchTerm)])
      .pipe(
        take(1),
        map(([productLines, searchResults]) => {
          let x = 0
          const mappedDataList = [];

          searchResults.forEach(item => {
            const mappedData = this.mapTopazToSearchResultViewModel(item);
            const productLine = productLines.find(element => element.id === mappedData.productLineId)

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

  private getAllItemsBySearchTerm(searchTerm: TopazDataFilter) {
    return this.getItemSetBySearchTerm<{ first: number, count: number, more: boolean, data: any[] }>(searchTerm.searchWords, searchTerm.recordCount, searchTerm.startRecordIndex).pipe(
      expand(({ first, more, count }) =>
        (more ? this.getItemSetBySearchTerm<{ first: number, count: number, more: boolean, data: any[] }>
          (searchTerm.searchWords, searchTerm.recordCount, searchTerm.startRecordIndex + first + count) : EMPTY)),
      toArray(),
      map((responses: any[]) => [].concat(...responses.map(r => r.data))),
    );
  }

  private getAllEntitiesByType(entityType) {
    return this.getEntitySetByType<{ first: number, count: number, more: boolean, data: any[] }>(entityType, this.RECORD_COUNT, 0).pipe(
      expand(({ first, more, count }) =>
        (more ? this.getEntitySetByType<{ first: number, count: number, more: boolean, data: any[] }>
          (entityType, this.RECORD_COUNT, first + count) : EMPTY)),
      toArray(),
      map((responses: any[]) => [].concat(...responses.map(r => r.data))),
    );
  }

  private getItemSetBySearchTerm<T>(searchWords: string, recordCount: number, startRecordIndex: number): Observable<any> {
    // HON-5514 in some cases (dev) topaz does not have tags
    const tagsParameter = !!this.config.topazTag ? `&tags=${this.config.topazTag}` : ""; 
    const url = `${this.config.topazURI}/Entities?count=${recordCount}&offset=${startRecordIndex}&searchterms=${searchWords}&backend=${this.config.topazDB}${tagsParameter}`;
    return this.httpClient.get<any[]>(url);
  }

  getEntitySetByType<T>(typeName, recordCount: number, startRecordIndex: number): Observable<any> {
    // HON-5514 in some cases (dev) topaz does not have tags
    const tagsParameter = !!this.config.topazTag ? `&tags=${this.config.topazTag}` : ""; 
    const url = `${this.config.topazURI}/Entities?count=${recordCount}&offset=${startRecordIndex}&query=item.metadata.typeName==${typeName}&backend=${this.config.topazDB}${tagsParameter}`;
    return this.httpClient.get<any[]>(url);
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
              mappedData.product = mappedData.itemType;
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
              mappedData.pricePerUnit = this.formatPricePerUnit(attributeSet.data.unitOfMeasurequantity);
              mappedData.netPrice = attributeSet.data.usaColumn3Price;
              mappedData.unitPrice = attributeSet.data.unitPrice;
            }
          }
        });
      }
    }

    // HON-5341 if we did not get a unitOfMeasurequantity try to fall-back on ACCUBID uom
    if (mappedData && !mappedData.pricePerUnit && !!mappedData.laborUnit) {
      const uoms = { E: "1", C: "100", M: "1000" };
      if (mappedData.laborUnit in uoms) {
        mappedData.pricePerUnit = uoms[mappedData.laborUnit];
      }
    }

    if (mappedData && mappedData.manufacturerName) {
      const splitManufacturer = mappedData.manufacturerName.split(" - ");
      if (splitManufacturer[0] === splitManufacturer[1]) {
        mappedData.manufacturerName = splitManufacturer[0];
      }
    }

    return mappedData;
  }

  // HON-5341/HON-5949 Convert pricePerUnit value like "1.0000" to "1" but don't modify value like "1.2"
  formatPricePerUnit(pricePerUnit: string): string {
    const converted = Number(pricePerUnit);
    return Number.isNaN(converted) ? pricePerUnit : converted.toString();
  }

  private getValueAsTranslatedString(value: any): string {
    if (!value || typeof value === 'string') {
      return value;
    }
    else {
      return value.master || value.en || "";
    }
  }

  fetchProductLines() {
    this.productLines$.pipe(take(1)).subscribe();
  }

}
