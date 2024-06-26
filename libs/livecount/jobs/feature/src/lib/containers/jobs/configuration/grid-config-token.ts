import { InjectionToken, Injector, inject } from '@angular/core';
import { GridConfig } from './grid-config';
import { ActivatedRoute } from '@angular/router';
import { JobsGridConfig } from './jobs-grid-config';
import { AllJobsGridConfig } from './all-jobs-grid-config';

export const GRID_CONFIG_TOKEN = new InjectionToken<GridConfig>('GridConfigToken');
export function gridConfigFactory(
  route: ActivatedRoute,
): GridConfig {
  const injector = inject(Injector);
  const showAllJobs = route.snapshot.data['showAllJobs'] || false;
  return showAllJobs ? injector.get(AllJobsGridConfig) : injector.get(JobsGridConfig);
}
