import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { BidBreakdownViewBreadcrumbResolver } from './bid-breakdown-view-breadcrumb.resolver';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { MainPageBreadcrumbResolver, EstimateNameBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { of } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';
import { MockService } from 'ng-mocks';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';

describe('BidBreakdownViewBreadcrumbResolver', () => {
  let resolver: BidBreakdownViewBreadcrumbResolver;
  let mainPageBreadcrumbResolver: MainPageBreadcrumbResolver;
  let estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver;
  let translocoService: TranslocoService;
  let bidBreakdownFacade: BidBreakdownFacade;

  beforeEach(() => {
    mainPageBreadcrumbResolver = MockService(MainPageBreadcrumbResolver);
    estimateNameBreadcrumbResolver = MockService(EstimateNameBreadcrumbResolver);
    translocoService = MockService(TranslocoService);
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      selectedBidBreakdown: signal(null),
    });

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownViewBreadcrumbResolver,
        { provide: TranslocoService, useValue: translocoService },
        { provide: MainPageBreadcrumbResolver, useValue: mainPageBreadcrumbResolver },
        { provide: EstimateNameBreadcrumbResolver, useValue: estimateNameBreadcrumbResolver },
        { provide: BidBreakdownFacade, useValue: bidBreakdownFacade },
      ],
    });
    resolver = TestBed.inject(BidBreakdownViewBreadcrumbResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should resolve breadcrumb data for bid breakdown view without selected item', (done) => {
    const projectsBreadCrumb: BreadcrumbData = {
      name: 'Projects',
      path: '/projects',
    };
    const projectNameBreadCrumb: BreadcrumbData = {
      name: 'project',
      path: 'projectId/estimates',
    };
    const estimateBreadcrumb: BreadcrumbData = {
      name: 'estimate',
      path: 'estimate-takeoff',
    };
    const expectedBidBreakdownsBreadcrumb: BreadcrumbData = {
      name: 'Bid Breakdowns',
      path: '/bid-breakdowns',
    };

    jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectsBreadCrumb, projectNameBreadCrumb]));
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
    jest.spyOn(translocoService, 'translate').mockReturnValueOnce('Bid Breakdowns');

    let expectedBreadcrumbs;
    resolver.resolve({} as ActivatedRouteSnapshot).subscribe((breadcrumbsData) => {
      expectedBreadcrumbs = breadcrumbsData;
      done();
    });

    expect(mainPageBreadcrumbResolver.resolve).toHaveBeenCalled();
    expect(estimateNameBreadcrumbResolver.resolve).toHaveBeenCalled();
    expect(translocoService.translate).toHaveBeenCalledTimes(1);
    expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.bidBreakdowns`);
    expect(expectedBreadcrumbs).toEqual([
      projectsBreadCrumb,
      projectNameBreadCrumb,
      estimateBreadcrumb,
      expectedBidBreakdownsBreadcrumb,
    ]);
  });

  it('should resolve breadcrumb data showing selected bid breakdown name like "System - Unit"', (done) => {
    const projectsBreadCrumb: BreadcrumbData = {
      name: 'Projects',
      path: '/projects',
    };
    const projectNameBreadCrumb: BreadcrumbData = {
      name: 'project',
      path: 'projectId/estimates',
    };
    const estimateBreadcrumb: BreadcrumbData = {
      name: 'estimate',
      path: 'estimate-takeoff',
    };
    const expectedBidBreakdownsBreadcrumb: BreadcrumbData = {
      name: 'Bid Breakdowns',
      path: '/bid-breakdowns',
    };

    const mockBidBreakdownItem: BidBreakdownItem = {
      name: 'System - Unit',
      unallocatedCost: 1000,
      groupedBy: 'System',
      roundTotal: 5000,
      autoAllocationMethod: 'Material',
    };

    const expectedSelectedBreadcrumb: BreadcrumbData = {
      name: 'System - Unit',
      parentUrl: '/bid-breakdowns',
    };

    bidBreakdownFacade.selectedBidBreakdown = signal(mockBidBreakdownItem);

    jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectsBreadCrumb, projectNameBreadCrumb]));
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
    jest.spyOn(translocoService, 'translate').mockReturnValueOnce('Bid Breakdowns');

    let expectedBreadcrumbs;
    resolver.resolve({} as ActivatedRouteSnapshot).subscribe((breadcrumbsData) => {
      expectedBreadcrumbs = breadcrumbsData;
      done();
    });

    expect(mainPageBreadcrumbResolver.resolve).toHaveBeenCalled();
    expect(estimateNameBreadcrumbResolver.resolve).toHaveBeenCalled();
    expect(translocoService.translate).toHaveBeenCalledTimes(1);
    expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.bidBreakdowns`);
    expect(expectedBreadcrumbs).toEqual([
      projectsBreadCrumb,
      projectNameBreadCrumb,
      estimateBreadcrumb,
      expectedBidBreakdownsBreadcrumb,
      expectedSelectedBreadcrumb,
    ]);
  });
});
