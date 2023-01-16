import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchStateService extends StateService {
  rootFolderId$: Observable<string>;

  constructor(private estimatesFacade: EstimatesFacade, private assembliesFacade: AssembliesFacade) {
    super();
    this.rootFolderId$ = estimatesFacade.selectedEstimateIndustry$.pipe(
      withLatestFrom(assembliesFacade.rootFolders$),
      map(([selectedEstimateIndustry, rootFolders]) => {
        return rootFolders.find((folder) => folder.folderName === selectedEstimateIndustry).id;
      })
    );
  }
}
