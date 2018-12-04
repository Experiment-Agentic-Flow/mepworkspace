import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter } from 'rxjs/operators'
import { EstimatesActionTypes, EstimateSelected } from '@hcworkspace/persist';

@Injectable()
export class OrchestrationEffects {
  @Effect({ dispatch: false })
  navigateToDrawings$ = this.actions$.ofType(EstimatesActionTypes.EstimateSelected).pipe(filter(Boolean),
    tap((action: EstimateSelected) => this.router.navigate(['drawings']))
  );

  constructor(private actions$: Actions, private router: Router) {}
}
