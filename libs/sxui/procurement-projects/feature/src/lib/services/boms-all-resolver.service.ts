import { Injectable } from '@angular/core';

import {SxuiProjectsActions} from '@hcworkspace/sxui/procurement-projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { map, mapTo, take } from 'rxjs/operators';
import { Router } from "@angular/router";
import { BomsService } from './boms.services';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class BomsAllResolverService {

  readonly translationBaseSelector = 'procurementProjects';

  constructor(
    private actions$: Actions,
    private featureFlagsApi: FeatureFlagsApi,
    private router: Router,
    private bomsService: BomsService) {}

  resolve() {
    this.featureFlagsApi.featureFlagData$
      .pipe(map((data) => data.SX_MyBomsGrid))
      .subscribe((visible: boolean) => {
        if (visible) {
          this.bomsService.loadAllBoms();
        } else {
          this.router.navigate(['projects']);
        }
      });

    const success$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomsSuccess), mapTo(true));

    // Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
