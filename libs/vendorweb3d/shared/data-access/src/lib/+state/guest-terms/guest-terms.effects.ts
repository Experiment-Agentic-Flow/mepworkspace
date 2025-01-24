import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import * as guestTermsActions from './guest-terms.actions';

@Injectable()
export class Vendorweb3dDownloadFilesEffects {
  constructor(
    protected actions$: Actions
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: guestTermsActions.guestTermsEffectsInit.type };
  }
}
