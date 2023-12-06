import { Injectable, inject } from '@angular/core';
import { BuildingDataServiceEndpoints } from './building-data-service-end-points';
import { BaseApiService } from './base-api.service';
import { Configuration } from '../../../../../../../apps/sysque-electrical/src/app/configuration/configuration';
import { Environments } from '../../../../../../../apps/sysque-electrical/src/app/configuration/environments';
import { DocumentResult } from '@hcworkspace/sysque/toolbelt/data-access';
import { CurateSearchVm, QueryParams } from 'libs/sysque/toolbelt/feature/src/lib/models/curate-search-vm';
import { Store } from '@ngrx/store';
import { selectLastCurateSearchQuery } from '../../../../feature/src/lib/+state/tool-belt.selector';

@Injectable({
  providedIn: 'root',
})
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
    fittingDataQuery.RecordCount = 100;

    const url = `${this.apiDomain}/${this.version}/${BuildingDataServiceEndpoints.PostFittingDataByQueryUrl()}`;
    const body = JSON.stringify(fittingDataQuery);
    let result = await this.post<any, any>(url, body);
    var index = this.curateSearchLastIndexMap.get(key);
    index = index !==undefined? index+1000:0;

    if(result.data.documents.length>0){
      this.curateSearchLastIndexMap.set(key, index)
    }
      
    (result.data.documents as []).forEach(async (doc) => {
      documents.push(doc);
    });      
    return documents;
  }



  public  async getSizeData(fittingEntryId:number)
  {
      const sizes:string[] = [];
      const url = `${this.apiDomain}/${this.version}/${BuildingDataServiceEndpoints.GetFittingDataByFittingEntryId(fittingEntryId)}`;
      let dataDocument:any = await this.get(url, null);
      const fSizes = dataDocument['sizes'];
      fSizes.forEach((fittingSize:any) => {
        let size = '';
        if (fittingSize.decSizes == null) {
          return;
        }
        size = fittingSize.decSizes.reduce((current:any, dSize:any) => current + ( dSize.widthOrDiameter.toFixed(3) + 'x'), '');
        if (fittingSize.decSizes.length > 0) {
          size= this.trimEnd(size, 'x');
        }
        sizes.push(size);
      });
      return sizes;
    }
       // if (ConsumerApi.GetFittingDataDocumentByFittingEntryId(fittingEntryId, out FittingDataDocument dataDocument))
  //         {
  //            // List<FittingDataDocument_Size> fSizes = dataDocument.Sizes;
  //             foreach (FittingDataDocument_Size fittingSize in fSizes)
  //             {
  //                 string size = string.Empty;
  //                 if (fittingSize.DecSizes == null)
  //                 {
  //                     continue;
  //                 }

  //                 size = fittingSize.DecSizes.Aggregate(size, (current, dSize) => current + (dSize.WidthOrDiameter.ToString("0.###") + "x"));

  //                 if (fittingSize.DecSizes.Any())
  //                 {
  //                     size = size.TrimEnd('x');
  //                 }

  //                 // We want to save both the size and BDID.
  //                 fittingSizeInfo.Add((size, fittingSize.BDID));
  //             }
  //         }
  //     }
  //     catch (Exception ex)
  //     {
  //         Validate.LogException(ex);
  //     }

  //     // We match the fittingEntryId with corresponding size data.
  //     if (!SizeData.ContainsKey(fittingEntryId))
  //     {
  //         SizeData.Add(fittingEntryId, fittingSizeInfo);
  //     }
  // }


   trimEnd(inputString: string, charToRemove: string): string {
    while (inputString.endsWith(charToRemove)) {
        inputString = inputString.slice(0, -charToRemove.length);
    }
    return inputString;
}

}
