import { inject, Injectable } from '@angular/core';
import { HcuiMcaaApi } from '@hcworkspace/hcui/mcaa/api';
import { Store } from '@ngrx/store';
import { mcaaQuery } from '../+state/mcaa.selectors';

@Injectable({
  providedIn: 'root',
})
export class HcuiMcaaApiService implements HcuiMcaaApi {
  private readonly store = inject(Store);

  mcaaAuthDetails = this.store.selectSignal(mcaaQuery.getMcaaAuthDetails);
}
