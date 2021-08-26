import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/projects/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ProjectsFeatureStateService extends StateService {
  accountId$: Observable<string>;

  constructor(    
    private licenseFacade: LicenseFacade
  ) {
    super();
        
    this.accountId$ = this.licenseFacade.license$.pipe(
      map(license => {
        return license.accountId;
      })
    )
  }
}
