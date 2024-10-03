import { JobsPageConfigFactory } from './jobs-page-config-factory';
import { ActivatedRoute } from '@angular/router';
import { Injector } from '@angular/core';
import { AllJobsPageConfig } from './all-jobs-page-config';
import { ProjectJobsPageConfig } from './project-jobs-page-config';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { MockService } from 'ng-mocks';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { of } from 'rxjs';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

describe('JobsPageConfigFactory', () => {
  let route: ActivatedRoute;
  let injector: jasmine.SpyObj<Injector>;
  let estimateGridColumnDefinitions: EstimateGridColumnDefinition;
  let authenticateApi: AuthenticateApi;
  beforeEach(() => {
    route = jasmine.createSpyObj('ActivatedRoute', ['snapshot']);
    injector = jasmine.createSpyObj<Injector>('Injector', ['get']);
    estimateGridColumnDefinitions = MockService(EstimateGridColumnDefinition);
    authenticateApi = MockService(AuthenticateApi);
    authenticateApi.userId$ = of('userId');
  });

  it('should return AllJobsPageConfig when showAllJobs is true', () => {
    route.snapshot.data = { showAllJobs: true };
    estimateGridColumnDefinitions = MockService(EstimateGridColumnDefinition);
    estimateGridColumnDefinitions.name = createColumnOptions({
      dataField: 'name',
    });
    estimateGridColumnDefinitions.projectName = createColumnOptions({
      dataField: 'projectName',
    });
    estimateGridColumnDefinitions.createdBy = createColumnOptions({
      dataField: 'createdBy',
    });
    estimateGridColumnDefinitions.createdDate = createColumnOptions({
      dataField: 'createdDate',
    });
    authenticateApi = MockService(AuthenticateApi);
    authenticateApi.userId$ = of('userId');

    injector.get.and.returnValue(new AllJobsPageConfig(estimateGridColumnDefinitions, authenticateApi));

    const result = JobsPageConfigFactory(route, injector);

    expect(result instanceof AllJobsPageConfig).toBe(true);
  });

  it('should return ProjectJobsPageConfig when showAllJobs is false', () => {
    route.snapshot.data = { showAllJobs: false };
    injector.get.and.returnValue(new ProjectJobsPageConfig(estimateGridColumnDefinitions));

    const result = JobsPageConfigFactory(route, injector);

    expect(result instanceof ProjectJobsPageConfig).toBe(true);
  });
});
