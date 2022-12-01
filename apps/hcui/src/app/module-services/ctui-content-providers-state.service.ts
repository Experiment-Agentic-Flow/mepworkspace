import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ctui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CtuiContentProvidersStateService extends StateService {

  constructor(private licenseFacade: LicenseFacade) {
    super();
  }
}
