import { TestBed } from '@angular/core/testing';
import { QuotationBreadcrumbResolver } from './quotation-breadcrumb.resolver';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { MainPageBreadcrumbResolver } from './main-page-breadcrumb.resolver';
import { of } from 'rxjs';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';
import { MockService } from 'ng-mocks';
import { BreakdownType } from '@hcworkspace/hcui/closeout/data-access';

describe('QuotationBreadcrumbResolver', () => {
  let resolver: QuotationBreadcrumbResolver;
  let mainPageBreadcrumbResolver: MainPageBreadcrumbResolver;
  let estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver;
  let translocoService: TranslocoService;

  beforeEach(() => {
    mainPageBreadcrumbResolver = MockService(MainPageBreadcrumbResolver);
    estimateNameBreadcrumbResolver = MockService(EstimateNameBreadcrumbResolver);
    translocoService = MockService(TranslocoService);

    TestBed.configureTestingModule({
      providers: [
        QuotationBreadcrumbResolver,
        { provide: TranslocoService, useValue: translocoService },
        { provide: MainPageBreadcrumbResolver, useValue: mainPageBreadcrumbResolver },
        { provide: EstimateNameBreadcrumbResolver, useValue: estimateNameBreadcrumbResolver },
      ],
    });
    resolver = TestBed.inject(QuotationBreadcrumbResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should resolve breadcrumb data for quotation with default type', (done) => {
    const projectsBreadCrumb: BreadcrumbData = {
      path: '/projects',
      name: 'Projects',
    };
    const projectNameBreadCrumb: BreadcrumbData = {
      name: 'project',
      path: 'projectId/estimates',
    };
    const estimateBreadcrumb: BreadcrumbData = {
      name: 'estimate',
      path: 'estimate-takeoff',
    };
    const expectedFinalPricingBreadcrumb: BreadcrumbData = {
      name: 'finalPricing',
      path: '/estimate-closeout/final-pricing',
      parentUrl: 'estimate-takeoff',
    };
    const expectedQuotationBreadcrumb: BreadcrumbData = {
      name: 'quotationByArea',
      parentUrl: '/estimate-closeout/final-pricing',
    };

    // Create mock route with no query params
    const mockRoute = {
      queryParamMap: {
        get: jest.fn().mockReturnValue(null),
      },
    } as unknown as ActivatedRouteSnapshot;

    jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectsBreadCrumb, projectNameBreadCrumb]));
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
    jest
      .spyOn(translocoService, 'translate')
      .mockImplementation((key) => {
        if (key === `${featureScopeName}.quotation.finalPricing`) return 'finalPricing';
        if (key === `${featureScopeName}.quotation.quotationByArea`) return 'quotationByArea';
        return key;
      });

    let expectedBreadcrumbs;
    resolver.resolve(mockRoute).subscribe((breadcrumbsData) => {
      expectedBreadcrumbs = breadcrumbsData;
      done();
    });

    expect(mainPageBreadcrumbResolver.resolve).toHaveBeenCalled();
    expect(estimateNameBreadcrumbResolver.resolve).toHaveBeenCalled();
    expect(translocoService.translate).toHaveBeenCalledTimes(2);
    expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.quotation.finalPricing`);
    expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.quotation.quotationByArea`);
    expect(expectedBreadcrumbs).toEqual([
      projectsBreadCrumb,
      projectNameBreadCrumb,
      estimateBreadcrumb,
      expectedFinalPricingBreadcrumb,
      expectedQuotationBreadcrumb,
    ]);
  });

  [
    { type: BreakdownType.WorkBreakdown4, expectedNameId: 'quotationByArea' },
    { type: BreakdownType.WorkBreakdown2, expectedNameId: 'quotationBySystem' },
  ].forEach((breakdownType) => {
    it(`should resolve breadcrumb data for quotation with ${breakdownType.type} type`, (done) => {
      const projectsBreadCrumb: BreadcrumbData = {
        path: '/projects',
        name: 'Projects',
      };
      const projectNameBreadCrumb: BreadcrumbData = {
        name: 'project',
        path: 'projectId/estimates',
      };
      const estimateBreadcrumb: BreadcrumbData = {
        name: 'estimate',
        path: 'estimate-takeoff',
      };
      const expectedFinalPricingBreadcrumb: BreadcrumbData = {
        name: 'finalPricing',
        path: '/estimate-closeout/final-pricing',
        parentUrl: 'estimate-takeoff',
      };
      const expectedQuotationBreadcrumb: BreadcrumbData = {
        name: breakdownType.expectedNameId,
        parentUrl: '/estimate-closeout/final-pricing',
      };

      const mockRoute = {
        queryParamMap: {
          get: jest.fn().mockReturnValue(breakdownType.type),
        },
      } as unknown as ActivatedRouteSnapshot;

      jest
        .spyOn(mainPageBreadcrumbResolver, 'resolve')
        .mockReturnValue(of([projectsBreadCrumb, projectNameBreadCrumb]));
      jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((key) => {
          if (key === `${featureScopeName}.quotation.finalPricing`) return 'finalPricing';
          if (key === `${featureScopeName}.quotation.${breakdownType.expectedNameId}`) return breakdownType.expectedNameId;
          return key;
        });

      let expectedBreadcrumbs;
      resolver.resolve(mockRoute).subscribe((breadcrumbsData) => {
        expectedBreadcrumbs = breadcrumbsData;
        done();
      });

      expect(mockRoute.queryParamMap.get).toHaveBeenCalledWith('type');
      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.quotation.finalPricing`);
      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.quotation.${breakdownType.expectedNameId}`);
      expect(expectedBreadcrumbs).toEqual([
        projectsBreadCrumb,
        projectNameBreadCrumb,
        estimateBreadcrumb,
        expectedFinalPricingBreadcrumb,
        expectedQuotationBreadcrumb,
      ]);
    });
  });
});
