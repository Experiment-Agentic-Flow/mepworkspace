import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

export const jobsResolver: ResolveFn<boolean> = () => {
  const stylesFacade = inject(StylesFacade);
  const layersFacade = inject(LayersFacade);
  const drawingsFacade = inject(DrawingsFacade);

  drawingsFacade.sortDrawings([
    {
      sortBy: 'name',
      sortOrder: 'asc',
    },
  ]);
  stylesFacade.clearJobStyles();
  stylesFacade.resetActiveStyle();
  layersFacade.resetActiveLayer();

  return true;
};
