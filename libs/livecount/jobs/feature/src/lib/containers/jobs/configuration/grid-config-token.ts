import { InjectionToken, Injector, Provider, inject } from '@angular/core';
import { GridConfig } from './grid-config';
import { ActivatedRoute } from '@angular/router';
import { JobsGridConfig } from './jobs-grid-config';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { AllJobsGridConfig } from './all-jobs-grid-config';


export function createInjectionToken<T>(
  desc: string,
  factory: () => T,  
): InjectionToken<T> & Provider {
  const token = new InjectionToken<T>(
    desc,    
  );
  const provider: Provider = {
    provide: token,
    useFactory: factory,
  };
  return Object.assign(token, provider);
}

// export class GridConfigToken {
//   static readonly TOKEN = new InjectionToken<GridConfig>('GridConfigToken');

//   static factory(route: ActivatedRoute, columnDefinitions: EstimateGridColumnDefinition): GridConfig {
//     const showAllJobs = route.firstChild.snapshot.data['showAllJobs'] || false;
//     return showAllJobs ? new AllJobsGridConfig(columnDefinitions) : new JobsGridConfig(columnDefinitions);
//   }
// }

export const GRID_CONFIG_TOKEN = new InjectionToken<GridConfig>('GridConfigToken');

// export const GRID_CONFIG_TOKEN = createInjectionToken<GridConfig>('GridConfigToken', () => {
//   const injector = inject(Injector);
//   const route = injector.get(ActivatedRoute);
//   const columnDefinitions = injector.get(EstimateGridColumnDefinition);
//   const showAllJobs = route.snapshot.data['showAllJobs'] || false;
//   return showAllJobs ? new AllJobsGridConfig(columnDefinitions) : new JobsGridConfig(columnDefinitions);
// });

// export const GRID_CONFIG_TOKEN = new InjectionToken<GridConfig>('GridConfigToken', {
//   //providedIn: 'root',
//   factory: () => {
//     const injector = inject(Injector);
//     const route = injector.get(ActivatedRoute);
//     const columnDefinitions = injector.get(EstimateGridColumnDefinition);
//     const showAllJobs = route.firstChild.snapshot.data['showAllJobs'] || false;
//     return showAllJobs ? new AllJobsGridConfig(columnDefinitions) : new JobsGridConfig(columnDefinitions);
//   },
// });

export function gridConfigFactory(route: ActivatedRoute): GridConfig {
  const injector = inject(Injector);
  const showAllJobs = route.snapshot.data['showAllJobs'] || false;
  const columnDefinitions = injector.get(EstimateGridColumnDefinition);
  return showAllJobs ? new AllJobsGridConfig(columnDefinitions) : new JobsGridConfig(columnDefinitions);
}
