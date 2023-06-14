import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '@hcworkspace/shared/platform/projects/feature';

import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProjectsSharedFeatureStateService extends StateService {
  license$: Observable<any>;
  userId$: Observable<string>;
  isPojectAddressVisible$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();

    this.license$ = this.licenseFacade.license$;
    this.userId$ = this.licenseFacade.license$.pipe(map((license) => license?.uuid));
    this.isPojectAddressVisible$ = this.licenseFacade.featureFlagData$.pipe(map((data) => environment.features.isPojectAddressVisible));
  }
}
