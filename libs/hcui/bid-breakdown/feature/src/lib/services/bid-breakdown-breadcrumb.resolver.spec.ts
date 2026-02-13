import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ActivatedRouteSnapshot } from '@angular/router';
import { EstimateNameBreadcrumbResolver, MainPageBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { BidBreakdownBreadcrumbResolver } from './bid-breakdown-breadcrumb.resolver';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdown/data-access';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdown/model';
import { signal } from '@angular/core';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('BidBreakdownBreadcrumbResolver', () => {
  let subject: BidBreakdownBreadcrumbResolver;
  let mainPageBreadcrumbResolver: MainPageBreadcrumbResolver;
  let estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver;
  let translocoService: TranslocoService;
  let bidBreakdownFacade: BidBreakdownFacade;


  beforeEach(() => {
    mainPageBreadcrumbResolver = MockService(MainPageBreadcrumbResolver);
    estimateNameBreadcrumbResolver = MockService(EstimateNameBreadcrumbResolver);
    translocoService = MockService(TranslocoService);
    const mockBidBreakdownData: BidBreakdownItem[] = [
      {
        name: 'Test Item 1',
        unallocatedCost: 1000,
        groupedBy: 'Phase',
        roundTotal: 1000,
        autoAllocationMethod: 'Even',
      }];

    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      bidBreakdowns: signal(mockBidBreakdownData),
      loadBidBreakdowns: jest.fn(),
    });
    bidBreakdownFacade.selectedBidBreakdown = signal(mockBidBreakdownData[0]);

    spyOnAllFunctions(bidBreakdownFacade);

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownBreadcrumbResolver,
        { provide: TranslocoService, useValue: translocoService },
        { provide: MainPageBreadcrumbResolver, useValue: mainPageBreadcrumbResolver },
        { provide: EstimateNameBreadcrumbResolver, useValue: estimateNameBreadcrumbResolver },
        { provide: BidBreakdownFacade, useValue: bidBreakdownFacade },
      ],
    });

    subject = TestBed.inject(BidBreakdownBreadcrumbResolver);
  });

  it('should load the list of breadcrumbs based on the breadcrumbInformation value when the route navigate path bid-breakdowns', () => {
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
      routeConfig: {
        path: 'bid-breakdowns',
      },
      data: {
        routeTranslationKey: 'bidBreakdown',
      },
    };

    const expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, bidBreakdownBreadcrumb];
    let result;
    subject.resolve(route).subscribe((r) => (result = r));

    expect(result).toEqual(expectedBreadcrumb);
  });

  it('should load the list of breadcrumbs based on the breadcrumbInformation when the route navigate path is bid-breakdown-view', () => {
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
      path: 'bid-breakdowns',
      parentUrl: '/bid-breakdowns'
    };

    const bidBreakdownViewCrumb: BreadcrumbData = {
      name: 'Test Item 1',
      path: undefined,
      parentUrl: undefined,
    };

    jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectBreadCrumb, projectNameBreadCrumb]));
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
    jest.spyOn(translocoService, 'translate').mockReturnValue('Bid Breakdowns');

    const route: ActivatedRouteSnapshot = <any>{
      routeConfig: {
        path: 'bid-breakdown-view',
      },
      data: {
        routeTranslationKey: 'bidBreakdown',
      },
    };

    const expectedBreadcrumb = [projectBreadCrumb, projectNameBreadCrumb, estimateBreadcrumb, bidBreakdownBreadcrumb, bidBreakdownViewCrumb];
    let result;
    subject.resolve(route).subscribe((r) => (result = r));

    expect(result).toEqual(expectedBreadcrumb);
  });
});
