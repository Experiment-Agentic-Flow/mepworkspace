import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { ActivatedRouteSnapshot } from '@angular/router';
import { EstimateNameBreadcrumbResolver, MainPageBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { CloseoutBreadcrumbResolver } from './closeout-breadcrumb.resolver';
import { featureScopeName } from '../transloco.scope';

describe('CloseoutBreadcrumbResolver', () => {
  let subject: CloseoutBreadcrumbResolver;
  let mainPageBreadcrumbResolver: MainPageBreadcrumbResolver;
  let estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver;
  let translocoService: TranslocoService;
 
  beforeEach(() => {
    mainPageBreadcrumbResolver = MockService(MainPageBreadcrumbResolver);
    estimateNameBreadcrumbResolver = MockService(EstimateNameBreadcrumbResolver);
    translocoService = MockService(TranslocoService);

    TestBed.configureTestingModule({     
      providers: [
        CloseoutBreadcrumbResolver,
        { provide: TranslocoService, useValue: translocoService },
        { provide: MainPageBreadcrumbResolver, useValue: mainPageBreadcrumbResolver },
        { provide: EstimateNameBreadcrumbResolver, useValue: estimateNameBreadcrumbResolver },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
       
      ],
    });

    subject = TestBed.inject(CloseoutBreadcrumbResolver);
  });

  [
    {
      routeTranslationKey: 'rentalEquipment',
      closeoutBreadcrumb: {
        name: 'Rental Equipment',
        path: 'rental-equipment',
        parentUrl: undefined,
      },
    },
    {
      routeTranslationKey: 'subContractors',
      closeoutBreadcrumb: {
        name: 'Sub Contractors',
        path: 'sub-contractors',
        parentUrl: undefined,
      },
    },
    {
      routeTranslationKey: 'generalExpenses',
      closeoutBreadcrumb: {
        name: 'General Expenses',
        path: 'general-expenses',
        parentUrl: undefined,
      },
    },
    {
      routeTranslationKey: 'finalPricing',
      closeoutBreadcrumb: {
        name: 'Final Pricing',
        path: 'final-pricing',
        parentUrl: undefined,
      },
    },
  ].forEach((testcase) => {
    it(`should load the list of breadcrumbs based on the breadcrumbInformation value when routeTranslationKey ${testcase.routeTranslationKey} is set`, () => {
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

      const closeoutBreadcrumb: BreadcrumbData = testcase.closeoutBreadcrumb;
      jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectBreadCrumb, projectNameBreadCrumb]));
      jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
      jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of(testcase.closeoutBreadcrumb.name));

      const route: ActivatedRouteSnapshot = <any>{
        data: {
          breadcrumbInformation: [{ key: testcase.routeTranslationKey, path: testcase.closeoutBreadcrumb.path }],
          routeTranslationKey: testcase.routeTranslationKey,
        },
        routeConfig: { path: testcase.closeoutBreadcrumb.path },
      };

      const expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, closeoutBreadcrumb];
      let result;
      subject.resolve(route).subscribe((r) => (result = r));

      expect(result).toEqual(expectedBreadcrumb);
    });
  });

  [
    {
      fragment: 'directLabor',
      breadcrumbName: 'Direct Labor',
      breadcrumbInformation: [
        {
          key: 'labor',
          path: '/estimate-closeout/labor',
          parentUrl: '/estimate-closeout',
        },
        {
          key: 'directLabor',
          path: undefined,
          parentUrl: undefined,
        },
      ],
    },
    {
      fragment: 'indirectLabor',
      breadcrumbName: 'Indirect Labor',
      breadcrumbInformation: [
        {
          key: 'labor',
          path: '/estimate-closeout/labor',
          parentUrl: '/estimate-closeout',
        },
        {
          key: 'indirectLabor',
          path: undefined,
          parentUrl: undefined,
        },
      ],
    },
    {
      fragment: 'breakdownFactoring',
      breadcrumbName: 'Breakdown Factoring',
      breadcrumbInformation: [
        {
          key: 'labor',
          path: '/estimate-closeout/labor',
          parentUrl: '/estimate-closeout',
        },
        {
          key: 'breakdownFactoring',
          path: undefined,
          parentUrl: undefined,
        },
      ],
    },
  ].forEach((testcase) => {
    it(`should load the list of breadcrumbs based on the breadcrumbInformation value for labor ${testcase.fragment} subsections`, () => {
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

      const laborBreadcrumb: BreadcrumbData = {
        name: 'Labor',
        path: '/estimate-closeout/labor',
        parentUrl: '/estimate-closeout',
      };
      const subsectionBreadcrumb: BreadcrumbData = {
        name: testcase.breadcrumbName,
        path: undefined,
        parentUrl: undefined,
      };

      jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectBreadCrumb, projectNameBreadCrumb]));
      jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
      jest
        .spyOn(translocoService, 'selectTranslate')
        .mockReturnValueOnce(of('Labor'))
        .mockReturnValueOnce(of(testcase.breadcrumbName));

      const route: ActivatedRouteSnapshot = <any>{
        data: {
          breadcrumbInformation: testcase.breadcrumbInformation,
        },
        fragment: testcase.fragment,
      };

      let expectedBreadcrumb = [
        projectBreadCrumb,
        projectNameBreadCrumb,
        estimateBreadcrumb,
        laborBreadcrumb,
        subsectionBreadcrumb,
      ];

      let result;
      subject.resolve(route).subscribe((r) => (result = r));

      expect(result).toEqual(expectedBreadcrumb);
    });
  });

  it('should load the list of breadcrumbs based on the breadcrumbInformation for labor path', () => {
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

    const laborBreadcrumb: BreadcrumbData = {
      name: 'Labor',
      path: '/estimate-closeout/labor',
      parentUrl: undefined,
    };

    jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectBreadCrumb, projectNameBreadCrumb]));
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
    jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of('Labor'));

    const route: ActivatedRouteSnapshot = <any>{
      data: {
        breadcrumbInformation: [{ key: 'labor', path: '/estimate-closeout/labor' }],
      },
    };

    const expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, laborBreadcrumb];
    let result;
    subject.resolve(route).subscribe((r) => (result = r));
    expect(result).toEqual(expectedBreadcrumb);
  });
});
