import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class TakeoffGuard implements CanActivate {
  constructor(
    private router: Router,
    private estimatesFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade
  ) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return combineLatest([this.estimatesFacade.selectedEstimate$, this.drawingsFacade.allDrawings$]).pipe(
      switchMap(([selectedEstimate, allDrawings]) => {
        const showTicksheet =
          selectedEstimate?.physicalDrawings?.length > 0 || allDrawings.filter((x) => x.isDigitalDrawing).length === 0;
        return showTicksheet ? this.buildTree(next.data.takeoffGuard.redirectTo) : of(true);
      })
    );
  }
}
