import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { StateService } from '@hcworkspace/shared/projects/feature';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';


@Injectable({
  providedIn: 'root',
})
export class ProjectsSharedFeatureStateService extends StateService {
  license$: Observable<TrimbleLicense>;
  userId$: Observable<string>;

  constructor(private licenseFacade: LicenseFacade) {
    super();

    this.license$ = this.licenseFacade.license$;
    this.userId$ = this.licenseFacade.license$.pipe(map((license) => license?.Uuid));
  }
}
