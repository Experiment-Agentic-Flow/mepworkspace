import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { tap } from 'rxjs/operators';
import { LicenseActions } from '@hcworkspace/shared/mep-license-v3/data-access';

@Injectable()
export class OrchestrationEffects {
  constructor(private actions$: Actions, private router: Router) {}

  navigateToLandingPage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.loadInitialFeatureFlagsSuccess),
        tap((action: any) => {
          this.router.navigate(['libraries'], { state: { waitForResolver: false } });
        })
      ),
    { dispatch: false }
  );
}
