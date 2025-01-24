import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import { StateRestoreService } from '../../services/state-restore/state-restore.service';
import * as guestTermsActions from './guest-terms.actions';

@Injectable()
export class Vendorweb3dDownloadFilesEffects {
  constructor(
    protected actions$: Actions,
    protected stateRestoreService: StateRestoreService
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: guestTermsActions.guestTermsEffectsInit.type };
  }
}
