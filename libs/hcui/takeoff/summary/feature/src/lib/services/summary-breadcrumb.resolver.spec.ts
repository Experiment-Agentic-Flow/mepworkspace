import { EMPTY, Subject, of } from 'rxjs';
import { SummaryBreadcrumbResolver } from './summary-breadcrumb.resolver';
import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { provideMockActions } from '@ngrx/effects/testing';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { ActivatedRouteSnapshot } from '@angular/router';
import { EstimateNameBreadcrumbResolver, MainPageBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';

describe('SummaryBreadcrumbResolver', () => {
  let subject: SummaryBreadcrumbResolver;
  let actions$: Subject<any>;
  const scope = [{ scope: 'summaryFeature' }, { scope: 'test' }];

  beforeEach(() => {
    jest.resetAllMocks();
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
        SummaryBreadcrumbResolver,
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

    subject = TestBed.inject(SummaryBreadcrumbResolver);
  });

  it('should load the list of breadcrumbs based on the breadcrumbInformation value', () => {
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

    const summaryBreadcrumb: BreadcrumbData = {
      name: 'Summary',
      path: 'summary',
    };

    const projectBreadcrumbResolver: MainPageBreadcrumbResolver = TestBed.inject(MainPageBreadcrumbResolver);
    jest.spyOn(projectBreadcrumbResolver, 'resolve').mockReturnValue(of([projectBreadCrumb, projectNameBreadCrumb]));

    const estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver =
      TestBed.inject(EstimateNameBreadcrumbResolver);
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));

    const transloco = TestBed.inject(TranslocoService);
    jest
      .spyOn(transloco, 'translate')
      .mockImplementation(() => ['summary', Object({}), 'en'])
      .mockReturnValue('Summary');

    const route: ActivatedRouteSnapshot = <any>{
      data: {
        breadcrumbInformation: [{ key: 'summary', path: 'summary' }],
      },
    };

    const expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, summaryBreadcrumb];
    let result;
    subject.resolve(route).subscribe((r) => (result = r));

    expect(result).toEqual(expectedBreadcrumb);
  });
});
