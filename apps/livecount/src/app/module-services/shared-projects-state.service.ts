import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '@hcworkspace/shared/platform/projects/feature';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProjectsSharedFeatureStateService extends StateService {
  license$ = this.licenseFacade.license$;
  userId$ = this.licenseFacade.license$.pipe(map((license) => license?.uuid));
  isProjectAddressVisible$ = of(environment.features.isProjectAddressVisible);

  constructor(private licenseFacade: LicenseFacade) {
    super();
  }
}
