import { Injectable } from '@angular/core';

import { take, map, filter } from 'rxjs/operators';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { BreadcrumbsStateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class EstimateNameBreadcrumbResolver {
  constructor(private stateService: BreadcrumbsStateService) {}

  resolve() {
    const result$ = this.stateService.selectedEstimate$.pipe(
      filter((selectedEstimate) => !!selectedEstimate),
      map((selectedEstimate) => {
        let estimateBreadCrumb: BreadcrumbData = {
          name: selectedEstimate.name,
          path: 'estimate-takeoff/audit-trail',
        };
        return [estimateBreadCrumb];
      }),
      take(1)
    );

    return result$;
  }
}
