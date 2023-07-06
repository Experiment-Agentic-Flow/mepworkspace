import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, UrlTree, Router } from '@angular/router';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class EstimateV2Guard implements CanActivate {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private stateService: StateService,
    private router: Router
  ) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(
    next: ActivatedRouteSnapshot
  ): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return combineLatest([this.estimatesFacade.selectedEstimate$, this.stateService.allDrawings$]).pipe(
      switchMap(([selectedEstimate, allDrawings]) => {
        const hasDigitalDrawing = allDrawings?.some((d) => d.isDigitalDrawing);

        // Else: redirect to new graphical or new estimate takeoff
        if (next.routeConfig.path.includes('graphical-takeoff')) {
          return hasDigitalDrawing ? of(true) : this.buildTree(next.data?.estimateV2Guard?.routeEstimateTakeoff);
        }
        if (next.routeConfig.path.includes('estimate-takeoff')) {
          return !hasDigitalDrawing ? of(true) : this.buildTree(next.data?.estimateV2Guard?.routeGraphicalTakeoff);
        }
      })
    );
  }
}
