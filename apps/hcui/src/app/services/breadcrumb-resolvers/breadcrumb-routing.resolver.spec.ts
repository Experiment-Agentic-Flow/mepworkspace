import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { BreadcrumbRoutingResolver } from './breadcrumb-routing.resolver';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { provideMockStore } from '@ngrx/store/testing';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateNameBreadcrumbResolver, MainPageBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';

describe('BreadcrumbRoutingResolver', () => {
  let subject: BreadcrumbRoutingResolver;
  let actions$: Subject<any>;
  const scope = [{ scope: 'estimateTakeoffFeature' }, { scope: 'test' }];

  beforeEach(() => {
    actions$ = new Subject();

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        BreadcrumbRoutingResolver,
        provideMockStore({}),
        {
          provide: MainPageBreadcrumbResolver,
          useFactory: () =>
            MockService(MainPageBreadcrumbResolver, <any>{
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
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: scope,
          },
          multi: true,
        },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(BreadcrumbRoutingResolver);
  });

  it('should load the list of breadcrumbs', () => {
    const estimate: Estimate = <any>{
      name: 'My estimate',
    };
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const projectBreadCrumb: BreadcrumbData = {
      path: '/projects',
      name: 'Projects',
    };

    const projectNameBreadCrumb: BreadcrumbData = {
      name: 'My project',
      path: 'myProjectId/estimates',
    };

    const estimateBreadcrumb: BreadcrumbData = {
      name: 'My estimate',
      path: 'estimate-takeoff/audit-trail',
    };

    const takeoffBreadcrumb: BreadcrumbData = {
      name: 'Takeoff',
      path: ':projectId/estimates',
    };

    const expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, takeoffBreadcrumb];

    const projectBreadcrumbResolver: MainPageBreadcrumbResolver = TestBed.inject(MainPageBreadcrumbResolver);
    jest.spyOn(projectBreadcrumbResolver, 'resolve').mockReturnValue(of([projectBreadCrumb, projectNameBreadCrumb]));

    const estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver =
      TestBed.inject(EstimateNameBreadcrumbResolver);
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));

    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'translate').mockImplementation((key, params, lang) => {
      if (key === 'takeoff' && lang === 'en') {
        return 'Takeoff';
      }
      return '';
    });

    const route: ActivatedRouteSnapshot = <any>{
      routeConfig: {
        path: ':projectId/estimates',
      },
      data: {
        breadcrumbScopeName: 'estimateTakeoffFeature',
        routeTranslationKey: 'takeoff',
      },
    };

    subject.resolve(route).subscribe((result) => {
      expect(result).toEqual(expectedBreadcrumb);
    });
  });
});
