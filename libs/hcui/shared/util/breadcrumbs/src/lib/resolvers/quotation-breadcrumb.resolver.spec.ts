import { TestBed } from '@angular/core/testing';
import { QuotationBreadcrumbResolver } from './quotation-breadcrumb.resolver';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { MainPageBreadcrumbResolver } from './main-page-breadcrumb.resolver';
import { of } from 'rxjs';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';
import { MockService } from 'ng-mocks';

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

  it('should resolve breadcrumb data for quotation', (done) => {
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

    jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectsBreadCrumb, projectNameBreadCrumb]));
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
    jest.spyOn(translocoService, 'translate').mockReturnValueOnce('finalPricing').mockReturnValueOnce('quotationByArea');

    let expectedBreadcrumbs;
    resolver.resolve({} as ActivatedRouteSnapshot).subscribe((breadcrumbsData) => {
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
});
