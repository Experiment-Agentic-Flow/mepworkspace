import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, UrlTree, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class EstimateV2Guard  {
  constructor(private stateService: StateService, private router: Router) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(
    next: ActivatedRouteSnapshot
  ): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return this.stateService.allActiveDrawings$.pipe(
      switchMap((allActiveDrawings) => {
        const hasDigitalDrawing = allActiveDrawings?.some((d) => d.isDigitalDrawing);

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
