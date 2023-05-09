import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { take, map } from 'rxjs/operators';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { BreadcrumbsStateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class EstimateNameBreadcrumbResolver implements Resolve<BreadcrumbData[]> {
  constructor(private stateService: BreadcrumbsStateService) { }

  resolve() {
    const result$ = this.stateService.selectedEstimate$.pipe(map((selectedEstimate) => {
      let estimateBreadCrumb: BreadcrumbData = {
        name: selectedEstimate.name,
        path: 'estimate-takeoff/audit-trail',
      };
      return [estimateBreadCrumb]
    }),
      take(1));

    return result$;
  }
}
