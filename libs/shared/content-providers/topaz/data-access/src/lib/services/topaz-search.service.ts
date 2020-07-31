import { Injectable, Inject } from '@angular/core';
import { Observable, of, combineLatest,take,map } from 'rxjs';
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
  ) {}

  search(searchTerm: TopazDataFilter): Observable<TopazSearchResultsViewModel> {
    return combineLatest([this.getAllManufacturersForElectricalContent(),this.searchHttpRequest(searchTerm)])
    .pipe(
      take(1),
      map(([manufacturersResults,searchResults]) => {
        let x = 0
        const mappedDataList = [];
        const manufacturerList = (<any>manufacturersResults).data;

        searchResults.data.forEach(item => {
           const mappedData = <TopazSearchResultsViewModel>{}
           mappedData.fittingEntryID = item.id;

           item.attributeSets.forEach(attributeSet => {
             if (attributeSet.data.typeName === "Common.Product"){
              mappedData.longDescription = attributeSet.data.description;   
              mappedData.manufacturerName = manufacturerList.find(element => element.id === attributeSet.data.manufacturer).attributeSets[0].data.name; 
           
             }
             
           });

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

  
  getItemDetails(itemId: string): Observable<LuckinsFittingViewModel> {
    return this.luckinsHttpClient
      .get<LuckinsFittingViewModel>(this.config.luckinsURI + '/luckins/itemdetail/' + itemId);
  }

}
