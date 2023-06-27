import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from '@angular/router';
import { DrawingsActionTypes, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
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
    let selectedEstimateId;

    this.stateService.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
      selectedEstimateId = estimateId;
      this.drawingsFacade.loadAll(estimateId);
    });

    let enableTrimbleConnectProjects: boolean;
    this.stateService.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((enableProjectsFeature) => {
      enableTrimbleConnectProjects = enableProjectsFeature;
    });

    if (enableTrimbleConnectProjects && this.stateService.setProjectOnEstimateRoute) {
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

    this.drawingsFacade.loaded$
      .pipe(
        filter((x) => x === true),
        take(1)
      )
      .subscribe((_) => {
        this.drawingsFacade.loadAllScales();
        this.drawingsFacade.getDrawingsWithAnnotations(selectedEstimateId);
      });

    const { extras: { state: { waitForResolver } = { waitForResolver: false } } = {} } =
      this.router.getCurrentNavigation();

    if (!waitForResolver) return of(true);

    const success$ = zip(
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingsLoaded)),
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingScalesLoaded))
    ).pipe(
      switchMapTo(combineLatest([this.drawingsFacade.loaded$, this.drawingsFacade.scalesLoaded$])),
      filter(([drawingsLoaded, scalesLoaded]) => drawingsLoaded && scalesLoaded),
      switchMapTo(this.drawingsFacade.allDrawings$),
      map((drawings) => {
        if (drawings.filter((x) => x.isDigitalDrawing).length > 0) {
          this.router.navigate(['takeoff']);
        } else {
          this.router.navigate(['ticksheet']);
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
}
