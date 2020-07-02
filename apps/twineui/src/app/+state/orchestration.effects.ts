import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo } from 'rxjs/operators'
import { AuthActionTypes, AuthFacade, CredentialService, LicenseActionTypes, LicenseSelected } from '@hcworkspace/persist';
import { EstimateSelected, EstimatesActionTypes } from '@hcworkspace/hcui/estimates/data-access';

@Injectable()
export class OrchestrationEffects {
 
  constructor(private actions$: Actions, private router: Router, private authFacade: AuthFacade, private credentialsService: CredentialService) {}
}
