import { Injector, inject } from '@angular/core';
import { JobsPageConfig } from './jobs-page-config';
import { ActivatedRoute } from '@angular/router';
import { ProjectJobsPageConfig } from './project-jobs-page-config';
import { AllJobsPageConfig } from './all-jobs-page-config';

export function jobsPageConfigFactory(route: ActivatedRoute): JobsPageConfig {
  const injector = inject(Injector);
  const showAllJobs = route.snapshot.data['showAllJobs'] || false;
  return showAllJobs ? injector.get(AllJobsPageConfig) : injector.get(ProjectJobsPageConfig);
}
