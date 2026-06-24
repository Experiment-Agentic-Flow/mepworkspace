import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

export const jobsResolver: ResolveFn<boolean> = () => {
  const stylesFacade = inject(StylesFacade);
  const drawingsFacade = inject(DrawingsFacade);

  drawingsFacade.sortDrawings([
    {
      sortBy: 'name',
      sortOrder: 'asc',
    },
  ]);
  stylesFacade.clearJobStyles();

  return true;
};
