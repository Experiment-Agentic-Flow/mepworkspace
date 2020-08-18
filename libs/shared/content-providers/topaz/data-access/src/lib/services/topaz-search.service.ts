import { Injectable, Inject } from '@angular/core';
import { Observable, of, combineLatest } from 'rxjs';
import { map, take, switchMap, flatMap, tap, concatMap } from "rxjs/operators";
import { TopazDataAccessConfig } from '../config/topaz-data-access.config';
import { TopazDataFilter } from '../models/topaz-data-filter.model';
import { TopazSearchResultsViewModel } from '../models/topaz-search-view.model';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class TopazSearchService {
  constructor(
    @Inject(TopazDataAccessConfig) private config: TopazDataAccessConfig,
    private httpClient: HttpClient
  ) { }

  search(searchTerm: TopazDataFilter): Observable<TopazSearchResultsViewModel[]> {
    return combineLatest([this.getAllManufacturersForElectricalContent(), this.searchHttpRequest(searchTerm)])
      .pipe(
        take(1),
        map(([manufacturersResults, searchResults]) => {
          let x = 0
          const mappedDataList = [];
          let manufacturerList = [];

          if (manufacturersResults && manufacturersResults.data) {
            manufacturerList = manufacturersResults.data;
          }

          searchResults.data.forEach(item => {
            const mappedData = this.mapTopazToSearchResultViewModel(item);
            const manufacturer = manufacturerList.find(element => element.id === mappedData.manufacturerId)

            if (manufacturer && manufacturer.attributeSets && manufacturer.attributeSets[0]) {
              mappedData.manufacturerName = manufacturer.attributeSets[0].data.name;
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
    const url = `${this.config.topazURI}/Entities?&query=item.metadata.typeName==Common.Manufacturer&backend=${this.config.topazDB}`;

    return this.httpClient
      .get<any[]>(url)
  }
  getManufacturerDetails(manufacturerId: string): Observable<any> {
    return this.httpClient
      .get<any>(`${this.config.topazURI}/Entities/${manufacturerId}?backend=${this.config.topazDB}`);
  }


  getItemDetails(itemId: string): Observable<TopazSearchResultsViewModel> {

    return this.httpClient.get<any>(`${this.config.topazURI}/Entities/${itemId}?backend=${this.config.topazDB}`).pipe(

      concatMap(itemDetails => {

        const mappedData = this.mapTopazToSearchResultViewModel(itemDetails);

        return this.getManufacturerDetails(mappedData.manufacturerId).pipe(
          map(manufacturerDetails => {
            mappedData.manufacturerName = manufacturerDetails.attributeSets[0].data.name;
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
            if (attributeSet.data.typeName === "Common.Product") {
              mappedData.manufacturerId = attributeSet.data.manufacturer;
            
              //Mappings changed
              if (attributeSet.data.description){
                if (typeof attributeSet.data.description === 'string' ){
                  mappedData.longDescription = attributeSet.data.description
                }
                else{
                  mappedData.longDescription = attributeSet.data.description.master || attributeSet.data.description.en || "";
                }
              }

              mappedData.size = attributeSet.data.nominalSize || "No Size";

              //Mappings changed
              if (attributeSet.data.usaArticleNumber){
                if (typeof attributeSet.data.usaArticleNumber === 'string' ){
                  mappedData.catalogueNumber = attributeSet.data.usaArticleNumber;
                }
                else{
                  mappedData.catalogueNumber = attributeSet.data.usaArticleNumber.master || attributeSet.data.usaArticleNumber.en || "";
                }
              }
             
            }
            
            if (attributeSet.data.typeName === "MEP.Labor.Accubid") {
              mappedData.trimbleLabor = attributeSet.data.accubidLabor;
            }
            
            if (attributeSet.data.typeName === "MEP.Pricing.TradeService") {
              mappedData.price = attributeSet.data.column3Price;
              mappedData.priceUnit = attributeSet.data.unitOfMeasure;
            }
          }

        });
      }
    }

    return mappedData;

  }
}


