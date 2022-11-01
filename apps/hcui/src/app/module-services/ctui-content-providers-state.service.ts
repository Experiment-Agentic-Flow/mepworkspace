import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ctui/content-providers/feature';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CtuiContentProvidersStateService extends StateService {

  isSplitPriceLaborEnabled$: Observable<boolean>;

  constructor() {
    super();
    this.isSplitPriceLaborEnabled$ = of(false);
  }
}
