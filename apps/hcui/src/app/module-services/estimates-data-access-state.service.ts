import { Injectable, Pipe } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EstimatesDataAccessStateService extends StateService {

  isShowV1Estimates$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade,) {
    super();
    this.isShowV1Estimates$ = licenseFacade.isShowV1Estimates$;
  }
}
