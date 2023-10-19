import { Injectable } from '@angular/core';

import { SxuiProjectsActions, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import {map, mapTo, take} from 'rxjs/operators';
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { ToastService } from "@hcworkspace/shared/legacy/utils-common";
import { Router } from "@angular/router";
import { TranslocoService } from "@ngneat/transloco";

@Injectable({
  providedIn: 'root',
})
export class BomsAllResolverService  {

  readonly translationBaseSelector = 'procurementProjects';

  constructor(
    private actions$: Actions,
    private projectsFacade: SxuiProjectsFacade,
    private licenseFacade: LicenseFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private router: Router) {}

  resolve() {
    this.licenseFacade.featureFlagData$
      .pipe(map((data) => data.SX_MyBomsGrid))
      .subscribe((visible: boolean) => {
        if (!visible) { // todo
          this.projectsFacade.loadBoms();
        } else {

          this.toastService.error(this.translocoService.translateObject(`${this.translationBaseSelector}.myBoms.licenseError.notAcceptable`));
          this.router.navigate(['projects']);
        }
      });

    const success$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomsSuccess), mapTo(true));

    // Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
