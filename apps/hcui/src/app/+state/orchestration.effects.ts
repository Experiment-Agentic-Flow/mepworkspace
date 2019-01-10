import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter } from 'rxjs/operators'
import { EstimatesActionTypes, EstimateSelected } from '@hcworkspace/persist';

@Injectable()
export class OrchestrationEffects {
  @Effect({ dispatch: false })
  navigateToDrawings$ = this.actions$.ofType(EstimatesActionTypes.EstimateSelected).pipe(filter(Boolean),
    tap((action: EstimateSelected) => this.router.navigate(['drawings'], { fragment: '_' })) // TODO: use state parameter for NavigationExtras when using Angular >=7.2 to avoid url change issue
  );

  constructor(private actions$: Actions, private router: Router) {}
}
