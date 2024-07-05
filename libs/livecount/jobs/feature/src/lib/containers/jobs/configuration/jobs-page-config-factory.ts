import { Injector } from '@angular/core';
import { JobsPageConfig } from './jobs-page-config';
import { ActivatedRoute } from '@angular/router';
import { ProjectJobsPageConfig } from './project-jobs-page-config';
import { AllJobsPageConfig } from './all-jobs-page-config';

export function JobsPageConfigFactory(route: ActivatedRoute, injector: Injector): JobsPageConfig {
  const showAllJobs = route.snapshot.data['showAllJobs'] || false;
  return showAllJobs ? injector.get(AllJobsPageConfig) : injector.get(ProjectJobsPageConfig);
}
