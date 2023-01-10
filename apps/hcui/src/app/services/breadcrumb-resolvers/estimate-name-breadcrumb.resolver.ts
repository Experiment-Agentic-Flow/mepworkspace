import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BreadcrumbData } from '../../../../../../libs/hcui/estimates/feature/src';
import { EstimatesFacade } from '../../../../../../libs/shared/estimating/estimates/data-access/src';

@Injectable({
  providedIn: 'root',
})
export class EstimateNameBreadcrumbResolver implements Resolve<Observable<BreadcrumbData[]>> {
  breadcrumbsData: any[] = [];
  
  resolve(route: ActivatedRouteSnapshot): Observable<BreadcrumbData[]> {
    return this.estimatesFacade.selectedEstimate$.pipe(map(selectedEstimate => {
      const estimateBreadCrumb = {
        name: `${selectedEstimate.name}`,
        path: 'estimate-takeoff/audit-trail',
      };

      return [estimateBreadCrumb];
    }));
  }

  constructor(private estimatesFacade: EstimatesFacade) {
    
  }
}
