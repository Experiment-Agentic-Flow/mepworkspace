import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, NEVER, Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { BreadcrumbData, BreadcrumbRoutingResolverService } from './breadcrumb-resolver.service';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';

describe('BreadcrumbRoutingResolverService', () => {
  let subject: BreadcrumbRoutingResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.selectedEstimate$ = EMPTY;

    const stateService = MockService(StateService);
    stateService.selectedProject$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [
        BreadcrumbRoutingResolverService,
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StateService, useValue: stateService },
      ],
    });

    subject = TestBed.inject(BreadcrumbRoutingResolverService);
  });

  it('should load the list of breadcrumbs if the path does not includes estimates', () => {
    const estimate: Estimate = <any>{
      name: 'My estimate',
    };
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const project: ProjectResponse = <any>{
      id: 'projectId',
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
        name: 'Projects',
        path: '/projects',
      },
      {
        name: project.name,
        path: `${project.id}/estimates`,
      },
    ];

    expect(subject.resolve(route)).toEqual(expectedBreadcrumbsData);
  });

  it('should load the list of breadcrumbs if the path includes estimates', () => {
    const estimate: Estimate = <any>{
      name: 'My estimate',
    };
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const project: ProjectResponse = <any>{
      id: 'projectId',
    };
    const stateService: StateService = TestBed.inject(StateService);
    stateService.selectedProject$ = of(project);

    const route: ActivatedRouteSnapshot = <any>{
      routeConfig: {
        path: 'favorites',
      },
    };

    const expectedBreadcrumbsData: BreadcrumbData[] = [
      {
        name: 'Projects',
        path: '/projects',
      },
      {
        name: project.name,
        path: `${project.id}/estimates`,
      },
      {
        name: `${estimate.name}`,
        path: `${project.id}/estimates`,
      },
    ];

    expect(subject.resolve(route)).toEqual(expectedBreadcrumbsData);
  });
});
