import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { of } from 'rxjs';
import { filter, mapTo, switchMap, take, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class JobsResolverService {
  constructor(
    private estimatesFacade: EstimatesFacade,
    private stylesFacade: StylesFacade,
    private router: Router,
    private layersFacade: LayersFacade,
    private drawingsFacade: DrawingsFacade
  ) {}

  resolve() {
    this.drawingsFacade.clearDrawings();
    this.drawingsFacade.sortDrawings('name', 'asc');
    this.stylesFacade.clearJobStyles();
    this.stylesFacade.resetActiveStyle();
    this.layersFacade.resetActiveLayer();

    return this.estimatesFacade.nextEstimate$.pipe(
      take(1),
      switchMap((nextEstimate) => {
        if (nextEstimate) {
          this.estimatesFacade.selectNextEstimate();
          return this.estimatesFacade.selectedEstimate$.pipe(
            filter((estimate) => estimate?.id === nextEstimate.id),
            tap(() => {
              this.router.navigate(['drawings']);
            }),
            mapTo(true)
          );
        }

        return of(true);
      })
    );
  }
}
