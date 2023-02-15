import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '@hcworkspace/shared/application/guard/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LicenseStateService extends StateService {
  license$: Observable<TrimbleLicense>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.license$ =  this.licenseFacade.license$;
  }
}
