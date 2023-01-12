import { Injectable, OnDestroy } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

@Injectable({
  providedIn: 'root',
})
export class EstimateNameBreadcrumbResolver implements Resolve<Observable<BreadcrumbData>>, OnDestroy {
  readonly unsubscribe$ = new Subject();

  constructor(private estimatesFacade: EstimatesFacade) {}

  resolve(route: ActivatedRouteSnapshot): Observable<BreadcrumbData> {
    return this.estimatesFacade.selectedEstimate$.pipe(
      takeUntil(this.unsubscribe$),
      map((selectedEstimate) => {
        if (selectedEstimate) {
          const estimateBreadCrumb = {
            name: selectedEstimate.name,
            path: 'estimate-takeoff/audit-trail',
          };

          return estimateBreadCrumb;
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
