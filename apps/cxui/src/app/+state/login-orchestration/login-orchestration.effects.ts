import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateActionTypes, MepCredentialService, LogoutSuccess, MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { filter, tap, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(private actions$: Actions, private router: Router,private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepCredentialService: MepCredentialService,
    ) {}
}

