import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class EstimateNameBreadcrumbResolver implements Resolve<any> {
  breadcrumbsData: any[] = [];
  
  resolve(route: ActivatedRouteSnapshot): any {
    return this.estimateFcade.selectedEstimate$.pipe(map(selectedEstimate => {
      const estimateBreadCrumb = {
        name: `${selectedEstimate.name}`,
        path: 'estimate-takeoff/audit-trail',
      };
    });
  }

  constructor(private estimateFcade: EstimatesFacade) {
    
  }
}
