import { StateService } from '@hcworkspace/hcui/attachments/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Injectable({
  providedIn: 'root',
})
export class AttachmentsStateService extends StateService {
  accessToken$: Observable<string>;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade, private estimatesFacade: EstimatesFacade) {
    super();

    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }

  clearSelectedEstimate() {
    this.estimatesFacade.clearSelectedEstimate();
  }
}
