import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { bidBreakdownBreadcrumbResolver } from './bid-breakdown-breadcrumb.resolver';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { MainPageBreadcrumbResolver, EstimateNameBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { Observable, of } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';
import { MockService } from 'ng-mocks';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';

describe('BidBreakdownBreadcrumbResolver', () => {
  let mainPageBreadcrumbResolver: MainPageBreadcrumbResolver;
  let estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver;
  let translocoService: TranslocoService;
  let bidBreakdownFacade: BidBreakdownFacade;

  beforeEach(() => {
    mainPageBreadcrumbResolver = MockService(MainPageBreadcrumbResolver);
    estimateNameBreadcrumbResolver = MockService(EstimateNameBreadcrumbResolver);
    translocoService = MockService(TranslocoService);
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      selectedBidBreakdownDefinition: signal(null),
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: TranslocoService, useValue: translocoService },
        { provide: MainPageBreadcrumbResolver, useValue: mainPageBreadcrumbResolver },
        { provide: EstimateNameBreadcrumbResolver, useValue: estimateNameBreadcrumbResolver },
        { provide: BidBreakdownFacade, useValue: bidBreakdownFacade },
      ],
    });
  });

  it('should be created', () => {
    expect(bidBreakdownBreadcrumbResolver).toBeTruthy();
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
    jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of('Bid Breakdowns'));

    const dummyRoute = {} as ActivatedRouteSnapshot;
    const dummyState = {} as RouterStateSnapshot;

    TestBed.runInInjectionContext(
      () => bidBreakdownBreadcrumbResolver(dummyRoute, dummyState) as Observable<BreadcrumbData[]>
    ).subscribe((breadcrumbsData) => {
      expect(mainPageBreadcrumbResolver.resolve).toHaveBeenCalled();
      expect(estimateNameBreadcrumbResolver.resolve).toHaveBeenCalled();
      expect(translocoService.selectTranslate).toHaveBeenCalledTimes(1);
      expect(translocoService.selectTranslate).toHaveBeenCalledWith(
        'bidBreakdowns',
        {},
        expect.objectContaining({ scope: featureScopeName })
      );
      expect(breadcrumbsData).toEqual([
        projectsBreadCrumb,
        projectNameBreadCrumb,
        estimateBreadcrumb,
        expectedBidBreakdownsBreadcrumb,
      ]);
      done();
    });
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

    const mockBidBreakdownDefinition: BidBreakdownDefinition = {
      id: '1',
      estimateId: 'est-1',
      name: 'System - Unit',
      groupedBy: ['WorkBreakdown2'],
      roundTotal: 5000,
      autoAllocationMethod: 'Labour',
    };

    const expectedSelectedBreadcrumb: BreadcrumbData = {
      name: 'System - Unit',
      parentUrl: '/bid-breakdowns',
    };

    bidBreakdownFacade.selectedBidBreakdownDefinition = signal(mockBidBreakdownDefinition);

    jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectsBreadCrumb, projectNameBreadCrumb]));
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
    jest.spyOn(translocoService, 'selectTranslate').mockReturnValue(of('Bid Breakdowns'));

    const dummyRoute = {} as ActivatedRouteSnapshot;
    const dummyState = {} as RouterStateSnapshot;

    TestBed.runInInjectionContext(
      () => bidBreakdownBreadcrumbResolver(dummyRoute, dummyState) as Observable<BreadcrumbData[]>
    ).subscribe((breadcrumbsData) => {
      expect(mainPageBreadcrumbResolver.resolve).toHaveBeenCalled();
      expect(estimateNameBreadcrumbResolver.resolve).toHaveBeenCalled();
      expect(translocoService.selectTranslate).toHaveBeenCalledTimes(1);
      expect(translocoService.selectTranslate).toHaveBeenCalledWith(
        'bidBreakdowns',
        {},
        expect.objectContaining({ scope: featureScopeName })
      );
      expect(breadcrumbsData).toEqual([
        projectsBreadCrumb,
        projectNameBreadCrumb,
        estimateBreadcrumb,
        expectedBidBreakdownsBreadcrumb,
        expectedSelectedBreadcrumb,
      ]);
      done();
    });
  });
});
