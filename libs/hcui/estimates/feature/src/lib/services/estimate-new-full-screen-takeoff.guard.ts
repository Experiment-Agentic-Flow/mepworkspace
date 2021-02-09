import { combineLatest } from 'rxjs';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, UrlTree, Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class EstimateNewFullScreenTakeoffGuard implements CanActivate {
  constructor(
    private estimatesFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private licenseFacade: LicenseFacade,
    private router: Router
  ) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(
    next: ActivatedRouteSnapshot
  ): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return combineLatest([
      this.licenseFacade.featureNewTakeoff$,
      this.estimatesFacade.selectedEstimates$,
      this.drawingsFacade.allDrawings$,
    ]).pipe(
      switchMap(([featureNewTakeoff, selectedEstimate, allDrawings]) => {
        if (featureNewTakeoff === false) {
          return of(true);
        }
        const hasDigitalDrawing = allDrawings.filter((d) => d.isDigitalDrawing);
        if (hasDigitalDrawing.length !== 0) {
          return of(true);
        }

        if (
          (selectedEstimate.region === 'US' || selectedEstimate.region === 'CA') &&
          selectedEstimate.industry === DiscriminatorIndustry.Mechanical
        ) {
          return of(true);
        }
        if (selectedEstimate.version != 2) {
          return of(true);
        }

        return this.buildTree(next.data?.estimateNewFullScreenTakeoffGuard?.redirectTo);
      })
    );
  }
}
