import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import * as requestLicenseActions from './request-license.actions';

@Injectable()
export class Vendorweb3dRequestLicenseEffects {
  constructor(
    protected actions$: Actions
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: requestLicenseActions.requestedLicenseEffectsInit.type };
  }
}