import { Injectable } from '@angular/core';
import { take, map, filter, withLatestFrom } from 'rxjs/operators';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { BreadcrumbsStateService } from '../application-services/state.service';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';

@Injectable({
  providedIn: 'root',
})
export class EstimateNameBreadcrumbResolver {
  constructor(
    private stateService: BreadcrumbsStateService,
    private drawingsApi: DrawingsApi
  ) {}
  resolve() {
    const result$ = this.stateService.selectedEstimate$.pipe(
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
