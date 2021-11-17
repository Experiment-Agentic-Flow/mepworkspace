import { combineLatest } from 'rxjs';
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, UrlTree, Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class EstimateV1Guard implements CanActivate {
  constructor(
    private estimatesFacade: EstimatesFacade,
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
        // If estimate version is not set or not V2, proceed with this route to old takeoff/ticksheet
        if (selectedEstimate?.version !== 2) {
          return of(true);
        }

        // Else: redirect to new graphical or new estimate takeoff
        const hasDigitalDrawing = allDrawings?.some(d => d.isDigitalDrawing);
        const routePath = hasDigitalDrawing ? 'routeGraphicalTakeoff' : 'routeEstimateTakeoff';
        return this.buildTree(next.data?.estimateV1Guard?.[routePath]);
      })
    );
  }
}
