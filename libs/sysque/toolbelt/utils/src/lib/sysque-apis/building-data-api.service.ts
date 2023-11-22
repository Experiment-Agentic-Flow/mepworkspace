import { Injectable, inject } from '@angular/core';
import { BuildingDataServiceEndpoints } from './building-data-service-end-points';
import { BaseApiService } from './base-api.service';
import { Configuration } from '../../../../../../../apps/sysque-electrical/src/app/configuration/configuration';
import { Environments } from '../../../../../../../apps/sysque-electrical/src/app/configuration/environments';
import { DocumentResult } from '@hcworkspace/sysque/toolbelt/data-access';
import { CurateSearchVm, QueryParams } from 'libs/sysque/toolbelt/feature/src/lib/models/curate-search-vm';
import { Store } from '@ngrx/store';
import { selectCurateSearchLastIndex, selectLastCurateSearchQuery } from '../../../../feature/src/lib/+state/tool-belt.selector';

Injectable({ providedIn: 'root' });
export class BuildingDataApiService extends BaseApiService {
  apiDomain = '';
  version = 'v1';
 // curateSearchLastIndex: number = 0;
  curateSearchLastIndexMap: Map<number, number> =  new Map()
  lastCurateSearchQuery!: CurateSearchVm ;

  constructor(store: Store = inject(Store)) {
    super();
    store.select(selectLastCurateSearchQuery).subscribe((data) => {
      this.lastCurateSearchQuery = data as CurateSearchVm;
    });

    // store.select(selectCurateSearchLastIndex).subscribe((data) => {
    //    // this.curateSearchLastIndex = data;
    //   });

    /***
     * !important:
     * We are asking all the time the production domain here.
     * We have to change it to the correct domain.
     * Solution: backend can send angular witch domain to use throw routing.
     * Example for the call: http://localhost:4200/?bdsDomain=dev&accesstoken=123
     * bdsDomain: building data service domain to use.
     *
     */
    this.apiDomain = Configuration.getBuildingDataServiceUrl(Environments.prod);
  }


  public async GetFittingDataByQuery(fittingDataQuery: QueryParams,queryIndex:number, resetIndex:boolean, isFirstIteration:boolean): Promise<DocumentResult[]> {
    const key = queryIndex;
    if(isFirstIteration){
      this.curateSearchLastIndexMap.set(key, 0);
    }
    console.log(`resetIndex: ${resetIndex}`);
    var documents: DocumentResult[] = [];
    fittingDataQuery.StartRecordIndex = this.curateSearchLastIndexMap.get(key)??0; // resetIndex?0:this.curateSearchLastIndex;
    fittingDataQuery.RecordCount = 1000;

    const url = `${this.apiDomain}/${this.version}/${BuildingDataServiceEndpoints.PostFittingDataByQueryUrl()}`;
    const body = JSON.stringify(fittingDataQuery);
    let result = await this.post<any, any>(url, body);
    var index = this.curateSearchLastIndexMap.get(key);
    index = index !==undefined? index+1000:0;

    if(result.data.documents.length>0){
      this.curateSearchLastIndexMap.set(key, index)
    }
      
    (result.data.documents as []).forEach((doc) => {
      documents.push(doc);
    });      
    return documents;
  }
}
