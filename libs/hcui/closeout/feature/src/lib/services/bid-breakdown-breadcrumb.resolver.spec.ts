import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ActivatedRouteSnapshot } from '@angular/router';
import { EstimateNameBreadcrumbResolver, MainPageBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { BidBreakdownBreadcrumbResolver } from './bid-breakdown-breadcrumb.resolver';

describe('BidBreakdownBreadcrumbResolver', () => {
  let subject: BidBreakdownBreadcrumbResolver;
  let mainPageBreadcrumbResolver: MainPageBreadcrumbResolver;
  let estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver;
  let translocoService: TranslocoService;
 
  beforeEach(() => {
    mainPageBreadcrumbResolver = MockService(MainPageBreadcrumbResolver);
    estimateNameBreadcrumbResolver = MockService(EstimateNameBreadcrumbResolver);
    translocoService = MockService(TranslocoService);

    TestBed.configureTestingModule({     
      providers: [
        BidBreakdownBreadcrumbResolver,
        { provide: TranslocoService, useValue: translocoService },
        { provide: MainPageBreadcrumbResolver, useValue: mainPageBreadcrumbResolver },
        { provide: EstimateNameBreadcrumbResolver, useValue: estimateNameBreadcrumbResolver },
      ],
    });

    subject = TestBed.inject(BidBreakdownBreadcrumbResolver);
  });

  it('should load the list of breadcrumbs based on the breadcrumbInformation value when routeTranslationKey bidBreakdown is set', () => {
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

    const bidBreakdownBreadcrumb: BreadcrumbData = {
      name: 'Bid Breakdowns',
      path: undefined,
      parentUrl: undefined,
    };

    jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectBreadCrumb, projectNameBreadCrumb]));
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
    jest.spyOn(translocoService, 'translate').mockReturnValue('Bid Breakdowns');

    const route: ActivatedRouteSnapshot = <any>{
      data: {
        routeTranslationKey: 'bidBreakdown',
      },
    };

    const expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, bidBreakdownBreadcrumb];
    let result;
    subject.resolve(route).subscribe((r) => (result = r));

    expect(result).toEqual(expectedBreadcrumb);
  });
});
