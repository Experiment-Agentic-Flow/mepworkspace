import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { of } from 'rxjs';
import { filter, mapTo, switchMap, take, tap } from 'rxjs/operators';

export const jobsResolver: ResolveFn<boolean> = () => {
  const estimatesFacade = inject(EstimatesFacade);
  const stylesFacade = inject(StylesFacade);
  const router = inject(Router);
  const layersFacade = inject(LayersFacade);
  const drawingsFacade = inject(DrawingsFacade);

  drawingsFacade.sortDrawings('name', 'asc');
  stylesFacade.clearJobStyles();
  stylesFacade.resetActiveStyle();
  layersFacade.resetActiveLayer();

  return estimatesFacade.nextEstimate$.pipe(
    take(1),
    switchMap((nextEstimate) => {
      if (nextEstimate) {
        estimatesFacade.selectNextEstimate();
        return estimatesFacade.selectedEstimate$.pipe(
          filter((estimate) => estimate?.id === nextEstimate.id),
          tap(() => {
            router.navigate(['drawings']);
          }),
          mapTo(true)
        );
      }

      return of(true);
    })
  );
};
