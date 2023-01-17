import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { ProjectNameBreadcrumbResolver } from './project-name-breadcrumb.resolver';
import { provideMockActions } from '@ngrx/effects/testing';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { BreadcrumbRoutingResolver } from './breadcrumb-routing.resolver';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { provideMockStore } from '@ngrx/store/testing';

describe('BreadcrumbRoutingResolver', () => {
  let subject: BreadcrumbRoutingResolver;
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      providers: [
        BreadcrumbRoutingResolver,
        provideMockStore({}),
        {
          provide: ProjectNameBreadcrumbResolver,
          useFactory: () =>
            MockService(ProjectNameBreadcrumbResolver, <any>{
              resolve() {
                return EMPTY;
              },
            }),
        },
        {
          provide: EstimateNameBreadcrumbResolver,
          useFactory: () =>
            MockService(EstimateNameBreadcrumbResolver, <any>{
              resolve() {
                return EMPTY;
              },
            }),
        },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(BreadcrumbRoutingResolver);
  });

  [
    {
      estimateBreadcrumb: undefined,
      routeTranslationKey: undefined,
      expectedBreadcrumb: [
        {
          path: '/projects',
          routeTranslationKey: 'projects',
        },
        {
          name: 'My project',
          path: 'myProjectId/estimates',
        },
      ],
    },
    {
      estimateBreadcrumb: undefined,
      routeTranslationKey: 'takeoff',
      expectedBreadcrumb: [
        {
          path: '/projects',
          routeTranslationKey: 'projects',
        },
        {
          name: 'My project',
          path: 'myProjectId/estimates',
        },
        {
          routeTranslationKey: 'takeoff',
          path: ':projectId/estimates',
        },
      ],
    },
    {
      estimateBreadcrumb: {
        name: 'My estimate',
        path: 'estimate-takeoff/audit-trail',
      },
      routeTranslationKey: undefined,
      expectedBreadcrumb: [
        {
          path: '/projects',
          routeTranslationKey: 'projects',
        },
        {
          name: 'My project',
          path: 'myProjectId/estimates',
        },
        {
          name: 'My estimate',
          path: 'estimate-takeoff/audit-trail',
        },
      ],
    },
    {
      estimateBreadcrumb: {
        name: 'My estimate',
        path: 'estimate-takeoff/audit-trail',
      },
      routeTranslationKey: 'takeoff',
      expectedBreadcrumb: [
        {
          path: '/projects',
          routeTranslationKey: 'projects',
        },
        {
          name: 'My project',
          path: 'myProjectId/estimates',
        },
        {
          name: 'My estimate',
          path: 'estimate-takeoff/audit-trail',
        },
        {
          routeTranslationKey: 'takeoff',
          path: ':projectId/estimates',
        },
      ],
    },
  ].forEach((testcase) => {
    it('should load the list of breadcrumbs', () => {
      const estimate: Estimate = <any>{
        name: 'My estimate',
      };
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(estimate);

      const projectBreadCrumb: BreadcrumbData = {
        path: '/projects',
        routeTranslationKey: 'projects',
      };

      const projectNameBreadCrumb: BreadcrumbData = {
        name: 'My project',
        path: 'myProjectId/estimates',
      };

      const projectBreadcrumbResolver: ProjectNameBreadcrumbResolver = TestBed.inject(ProjectNameBreadcrumbResolver);
      spyOn(projectBreadcrumbResolver, 'resolve').and.returnValue(of([projectBreadCrumb, projectNameBreadCrumb]));

      const estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver =
        TestBed.inject(EstimateNameBreadcrumbResolver);
      spyOn(estimateNameBreadcrumbResolver, 'resolve').and.returnValue(of(testcase.estimateBreadcrumb));

      const route: ActivatedRouteSnapshot = <any>{
        routeConfig: {
          path: ':projectId/estimates',
        },
        data: {
          routeTranslationKey: testcase.routeTranslationKey,
        },
      };

      expect(subject.resolve(route)).toEqual(testcase.expectedBreadcrumb);
    });
  });
});
