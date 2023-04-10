import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { take, map } from 'rxjs/operators';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { EstimatesFacade } from '../+state/estimates.facade';

@Injectable({
  providedIn: 'root',
})
export class EstimateNameBreadcrumbResolver implements Resolve<BreadcrumbData[]> {
  constructor(private estimatesFacade: EstimatesFacade) { }

  resolve() {
    let estimateBreadCrumb: BreadcrumbData;

    const result$ = this.estimatesFacade.selectedEstimate$.pipe(map((selectedEstimate) => {
      estimateBreadCrumb = {
        name: selectedEstimate.name,
        path: 'estimate-takeoff/audit-trail',
      };
      return [estimateBreadCrumb]
    }),
      take(1));

    return result$;
  }
}
