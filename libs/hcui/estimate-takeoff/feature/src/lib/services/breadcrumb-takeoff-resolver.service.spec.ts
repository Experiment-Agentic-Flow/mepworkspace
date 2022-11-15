import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { BreadcrumbTakeoffRoutingResolverService } from './breadcrumb-takeoff-resolver.service';
import { BreadcrumbData } from '@hcworkspace/hcui/estimates/feature';

describe('BreadcrumbTakeoffRoutingResolverService', () => {
  let subject: BreadcrumbTakeoffRoutingResolverService;

  beforeEach(() => {
    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.selectedEstimate$ = EMPTY;

    const stateService = MockService(StateService);
    stateService.selectedProject$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [
        BreadcrumbTakeoffRoutingResolverService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StateService, useValue: stateService },
      ],
    });

    subject = TestBed.inject(BreadcrumbTakeoffRoutingResolverService);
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
        name: null,
        path: '/projects',
        routeTranslationKey: 'projects',
      },
      {
        name: project.name,
        path: `${project.id}/estimates`,
        routeTranslationKey: null,
      },
      {
        name: `${estimate.name}`,
        path: null,
        routeTranslationKey: null,
      },
      {
        name: null,
        path: null,
        routeTranslationKey: 'takeoff',
      },
    ];

    expect(subject.resolve(route)).toEqual(expectedBreadcrumbsData);
  });
});
