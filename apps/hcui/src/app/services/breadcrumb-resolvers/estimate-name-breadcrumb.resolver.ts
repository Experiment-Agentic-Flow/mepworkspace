import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { take } from 'rxjs/operators';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

@Injectable({
  providedIn: 'root',
})
export class EstimateNameBreadcrumbResolver implements Resolve<BreadcrumbData[]> {
  constructor(private estimatesFacade: EstimatesFacade) {}

  resolve(): BreadcrumbData[] {
    let estimateBreadCrumb: BreadcrumbData;
    this.estimatesFacade.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      estimateBreadCrumb = {
        name: selectedEstimate.name,
        path: 'estimate-takeoff/audit-trail',
      };
    });

    return [estimateBreadCrumb];
  }
}
