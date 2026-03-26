import { Injectable } from '@angular/core';
import { take, map, filter, withLatestFrom } from 'rxjs/operators';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({
  providedIn: 'root',
})
export class EstimateNameBreadcrumbResolver {
  constructor(
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi
  ) {}
  resolve() {
    const result$ = this.estimatesApi.selectedEstimate$.pipe(
      withLatestFrom(this.drawingsApi.allActiveDrawings$),
      filter(([selectedEstimate]) => !!selectedEstimate),
      map(([selectedEstimate, allActiveDrawings]) => {
        const path = allActiveDrawings?.some((d) => d.isDigitalDrawing) ? 'graphical-takeoff' : 'estimate-takeoff';

        const estimateBreadCrumb: BreadcrumbData = {
          name: selectedEstimate.name,
          path: path,
        };
        return [estimateBreadCrumb];
      }),
      take(1)
    );

    return result$;
  }
}
