import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo } from 'rxjs/operators'
import { EstimatesActionTypes, EstimateSelected, AuthActionTypes, AuthFacade, CredentialService, LicenseActionTypes, LicenseSelected } from '@hcworkspace/persist';

@Injectable()
export class OrchestrationEffects {
 
  constructor(private actions$: Actions, private router: Router, private authFacade: AuthFacade, private credentialsService: CredentialService) {}
}
