import { Injectable } from '@angular/core';

import { Store} from '@ngrx/store';

import * as fromLicense from './license.reducer';
import { licenseQuery } from './license.selectors';

@Injectable()
export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLicenseLoaded);

  constructor(private store: Store<fromLicense.LicensePartialState>) {}

}
