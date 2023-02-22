import { Injectable } from '@angular/core';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { StateService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchStateService extends StateService {
  rootFolderId$: Observable<string>;

  constructor(private estimatesFacade: EstimatesFacade, private assembliesFacade: AssembliesFacade, private itemManagerFacade: ItemManagerFacade) {
    super();
    this.rootFolderId$ = combineLatest([itemManagerFacade.selectedFavorite$, estimatesFacade.selectedEstimateIndustry$]).pipe(
      withLatestFrom(assembliesFacade.rootFolders$),
      map(([combinedResult, rootFolders]) => {
        const selectedIndustry = !!combinedResult[0] ? combinedResult[0].industry : combinedResult[1];
        
        return rootFolders.find((folder) => folder.folderName === selectedIndustry)?.id;
      })
    );
  }
}
