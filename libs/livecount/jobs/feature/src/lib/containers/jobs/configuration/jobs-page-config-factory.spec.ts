import { JobsPageConfigFactory } from './jobs-page-config-factory';
import { ActivatedRoute } from '@angular/router';
import { Injector } from '@angular/core';
import { AllJobsPageConfig } from './all-jobs-page-config';
import { ProjectJobsPageConfig } from './project-jobs-page-config';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { MockService } from 'ng-mocks';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TestBed } from '@angular/core/testing';
import { JobsPageStatusColumnDefinition } from './jobs-page-status-column-definition'

describe('JobsPageConfigFactory', () => {
  let route: ActivatedRoute;
  let injector: Injector; 
  let estimateGridColumnDefinitions: EstimateGridColumnDefinition;
  let allJobsPageConfig: AllJobsPageConfig;
  let projectJobsPageConfig: ProjectJobsPageConfig;
  let statusColumnDefinitions: JobsPageStatusColumnDefinition;
  beforeEach(() => {
    estimateGridColumnDefinitions = MockService(EstimateGridColumnDefinition);
    statusColumnDefinitions = MockService(JobsPageStatusColumnDefinition);

    allJobsPageConfig = MockService(AllJobsPageConfig);
    projectJobsPageConfig = MockService(ProjectJobsPageConfig);

    TestBed.configureTestingModule({
      providers: [
        { provide: EstimateGridColumnDefinition, useValue: MockService(EstimateGridColumnDefinition) },
        { provide: AllJobsPageConfig, useValue: allJobsPageConfig }, 
        { provide: ProjectJobsPageConfig, useValue: projectJobsPageConfig }, 
        { provide: ActivatedRoute, useValue: { snapshot: { data: { showAllJobs: true } } } },
        { provide: JobsPageStatusColumnDefinition, useValue: MockService(statusColumnDefinitions) },
      ],
    });

    injector = TestBed.inject(Injector);
    route = TestBed.inject(ActivatedRoute);
      
  });

  it('should return AllJobsPageConfig when showAllJobs is true', () => {
    route.snapshot.data = { showAllJobs: true };
    
    const result = JobsPageConfigFactory(route, injector);

    expect(result instanceof AllJobsPageConfig).toBe(true);
  });

  it('should return ProjectJobsPageConfig when showAllJobs is false', () => {
    route.snapshot.data = { showAllJobs: false };
    
    const result = JobsPageConfigFactory(route, injector);

    expect(result instanceof ProjectJobsPageConfig).toBe(true);
  });
});
