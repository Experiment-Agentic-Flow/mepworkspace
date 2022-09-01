import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class PhysicalDrawingsGuard implements CanActivate {
  constructor(private estimatesFacade: EstimatesFacade, private router: Router) {}

  canActivate(): Observable<boolean> {
    return combineLatest([
      this.estimatesFacade.selectedEstimate$,
      this.estimatesFacade.selectedEstimatePhysicalDrawings$,
    ]).pipe(
      map(([selectedEstimate, physicalDrawings]) => {
        if (physicalDrawings.length > 0 && (selectedEstimate.version === 1 || selectedEstimate.version == null)) {
          this.router.navigate(['ticksheet']);
          return false;
        } else {
          return true;
        }
      })
    );
  }
}
