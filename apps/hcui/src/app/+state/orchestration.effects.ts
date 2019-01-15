import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter } from 'rxjs/operators'
import { EstimatesActionTypes, EstimateSelected } from '@hcworkspace/persist';
import { LicenseActionTypes, LicenseSelected } from '@hcworkspace/license';
import { debug } from 'util';

@Injectable()
export class OrchestrationEffects {
  @Effect({ dispatch: false })
  navigateToDrawings$ = this.actions$.ofType(EstimatesActionTypes.EstimateSelected).pipe(filter(Boolean),
    tap((action: EstimateSelected) => this.router.navigate(['drawings'], { fragment: '_' })) // TODO: use state parameter for NavigationExtras when using Angular >=7.2 to avoid url change issue
  );

  @Effect({ dispatch: false})
  navigateToEstimates$ = this.actions$.ofType(LicenseActionTypes.LicenseSelected).pipe(
    tap(x => console.log('license selected orchestration')),
    filter(Boolean),
    tap((action:LicenseSelected) => this.router.navigate(['estimates']))
  );

  constructor(private actions$: Actions, private router: Router) {}
}
