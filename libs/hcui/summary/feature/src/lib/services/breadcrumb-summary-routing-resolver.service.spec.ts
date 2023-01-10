import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { BreadcrumbData } from '@hcworkspace/hcui/estimates/feature';
import { BreadcrumbSummaryRoutingResolverService } from './breadcrumb-summary-routing-resolver.service';

describe('BreadcrumbSummaryRoutingResolverService', () => {
  let service: BreadcrumbSummaryRoutingResolverService;

  beforeEach(() => {
    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.selectedEstimate$ = EMPTY;

    const stateService = MockService(StateService);
    stateService.selectedProject$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [
        BreadcrumbSummaryRoutingResolverService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StateService, useValue: stateService },
      ],
    });

    service = TestBed.inject(BreadcrumbSummaryRoutingResolverService);
  });

  it('should load the list of breadcrumbs', () => {
    const estimate: Estimate = <any>{
      name: 'My estimate',
    };
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const project: ProjectResponse = <any>{
      id: 'projectId',
      name: 'Project Name',
    };
    const stateService: StateService = TestBed.inject(StateService);
    stateService.selectedProject$ = of(project);

    const route: ActivatedRouteSnapshot = <any>{
      routeConfig: {
        path: ':projectId/estimates',
      },
    };

    const expectedBreadcrumbsData: BreadcrumbData[] = [
      {
        path: '/projects',
        routeTranslationKey: 'projects',
      },
      {
        name: project.name,
        path: `${project.id}/estimates`,
      },
      {
        name: `${estimate.name}`,
        path: 'estimate-takeoff/audit-trail',
      },
      {
        routeTranslationKey: 'summary',
      },
    ];

    expect(service.resolve(route)).toEqual(expectedBreadcrumbsData);
  });
});
