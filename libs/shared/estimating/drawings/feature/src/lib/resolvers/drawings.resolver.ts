import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from '@angular/router';
import { DrawingsActionTypes, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge, of, throwError, zip } from 'rxjs';
import { filter, map, mapTo, switchMap, switchMapTo, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class DrawingsResolver implements Resolve<boolean> {
  constructor(
    private actions$: Actions,
    private drawingsFacade: DrawingsFacade,
    private router: Router,
    private stateService: StateService
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    if (this.stateService.setProjectOnEstimateRoute) {
      return this.resolveOrRedirectToSetProject();
    }

    return this._resolve();
  }

  private _resolve() {
    let selectedEstimateId;

    this.stateService.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
      selectedEstimateId = estimateId;
      this.drawingsFacade.loadAll(estimateId);
    });

    this.drawingsFacade.loaded$
      .pipe(
        filter((x) => x === true),
        take(1)
      )
      .subscribe((_) => {
        this.drawingsFacade.loadAllScales();
        this.drawingsFacade.getDrawingsWithAnnotations(selectedEstimateId);
      });

    const waitForResolver = this.router.getCurrentNavigation().extras?.state?.waitForResolver ?? false;
    if (!waitForResolver) {
      return of(true);
    }

    const success$ = zip(
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingsLoaded)),
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingScalesLoaded))
    ).pipe(
      switchMapTo(combineLatest([this.drawingsFacade.loaded$, this.drawingsFacade.scalesLoaded$])),
      filter(([drawingsLoaded, scalesLoaded]) => drawingsLoaded && scalesLoaded),
      switchMapTo(this.drawingsFacade.allDrawings$),
      map((drawings) => {
        if (drawings.filter((x) => x.isDigitalDrawing).length > 0) {
          this.router.navigate(['estimate-takeoff']);
        } else {
          this.router.navigate(['graphical-takeoff']);
        }
      }),
      mapTo(true)
    );

    const error$ = merge(
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingsLoadError)),
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingScalesLoadError))
    ).pipe(switchMap((drawingsError, scaleError) => throwError(drawingsError ? drawingsError : scaleError)));

    return merge(success$, error$).pipe(take(1));
  }

  private resolveOrRedirectToSetProject() {
    return this.stateService.enableTrimbleConnectProjects$.pipe(
      take(1),
      switchMap((enableProjectsFeature) => {
        if (enableProjectsFeature) {
          let selectedEstimate: Estimate;
          this.stateService.selectedEstimate$.pipe(take(1)).subscribe((estimate) => {
            selectedEstimate = estimate;
          });

          if (!selectedEstimate?.projectId) {
            this.router.navigate([this.stateService.setProjectOnEstimateRoute]);
          } else {
            this.stateService.selectedProject$.pipe(take(1)).subscribe((selectedProject) => {
              if (selectedEstimate && selectedEstimate.projectId !== selectedProject?.id) {
                this.stateService.getProject(selectedEstimate.projectId);
              }
            });
          }
        }
        return this._resolve();
      })
    );
  }
}
