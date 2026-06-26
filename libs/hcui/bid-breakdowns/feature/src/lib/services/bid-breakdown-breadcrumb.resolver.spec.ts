import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { MainPageBreadcrumbResolver, EstimateNameBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { Observable, of } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';
import { MockService } from 'ng-mocks';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition, BidBreakdownGroupBy } from '@hcworkspace/hcui/bid-breakdowns/model';
import { BID_BREAKDOWN_ROUTE_PATHS } from '../util/bid-breakdown-route-paths';
import { bidBreakdownBreadcrumbResolver } from './bid-breakdown-breadcrumb.resolver';

describe('BidBreakdownBreadcrumbResolver', () => {
  let mainPageBreadcrumbResolver: MainPageBreadcrumbResolver;
  let estimateNameBreadcrumbResolver: EstimateNameBreadcrumbResolver;
  let translocoService: TranslocoService;
  let bidBreakdownFacade: BidBreakdownFacade;
  let selectedBidBreakdownDefinitionSignal: WritableSignal<BidBreakdownDefinition | null>;

  const projectsBreadCrumb: BreadcrumbData = { name: 'Projects', path: '/projects' };
  const projectNameBreadCrumb: BreadcrumbData = { name: 'project', path: 'projectId/estimates' };
  const estimateBreadcrumb: BreadcrumbData = { name: 'estimate', path: 'estimate-takeoff' };
  const bidBreakdownsLabel = 'Bid Breakdowns';
  const reportLabel = 'Report';

  const mockBidBreakdownDefinition: BidBreakdownDefinition = {
    id: '1',
    estimateId: 'est-1',
    name: 'System - Unit',
    groupedBy: [{ fieldName: 'WorkBreakdown2' }] as BidBreakdownGroupBy[],
    roundTotal: 5000,
    autoAllocationMethod: 'Labour',
  };

  const routeFor = (path: string): ActivatedRouteSnapshot =>
    ({ routeConfig: { path } }) as unknown as ActivatedRouteSnapshot;

  beforeEach(() => {
    selectedBidBreakdownDefinitionSignal = signal<BidBreakdownDefinition | null>(null);

    mainPageBreadcrumbResolver = MockService(MainPageBreadcrumbResolver);
    estimateNameBreadcrumbResolver = MockService(EstimateNameBreadcrumbResolver);
    translocoService = MockService(TranslocoService);
    bidBreakdownFacade = MockService(BidBreakdownFacade, {
      selectedBidBreakdownDefinition: selectedBidBreakdownDefinitionSignal,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: TranslocoService, useValue: translocoService },
        { provide: MainPageBreadcrumbResolver, useValue: mainPageBreadcrumbResolver },
        { provide: EstimateNameBreadcrumbResolver, useValue: estimateNameBreadcrumbResolver },
        { provide: BidBreakdownFacade, useValue: bidBreakdownFacade },
      ],
    });

    jest.spyOn(mainPageBreadcrumbResolver, 'resolve').mockReturnValue(of([projectsBreadCrumb, projectNameBreadCrumb]));
    jest.spyOn(estimateNameBreadcrumbResolver, 'resolve').mockReturnValue(of([estimateBreadcrumb]));
    jest
      .spyOn(translocoService, 'selectTranslate')
      .mockReturnValueOnce(of(bidBreakdownsLabel))
      .mockReturnValueOnce(of(reportLabel));
  });

  it('should be created', () => {
    expect(bidBreakdownBreadcrumbResolver).toBeTruthy();
  });

  it('should call selectTranslate for bidBreakdowns and export.report keys', (done) => {
    const dummyState = {} as RouterStateSnapshot;

    TestBed.runInInjectionContext(
      () =>
        bidBreakdownBreadcrumbResolver(routeFor(BID_BREAKDOWN_ROUTE_PATHS.LIST), dummyState) as Observable<
          BreadcrumbData[]
        >
    ).subscribe(() => {
      expect(translocoService.selectTranslate).toHaveBeenCalledTimes(2);
      expect(translocoService.selectTranslate).toHaveBeenCalledWith(
        'bidBreakdowns',
        {},
        expect.objectContaining({ scope: featureScopeName })
      );
      expect(translocoService.selectTranslate).toHaveBeenCalledWith(
        'export.report',
        {},
        expect.objectContaining({ scope: featureScopeName })
      );
      done();
    });
  });

  describe(`LIST route (${BID_BREAKDOWN_ROUTE_PATHS.LIST})`, () => {
    it('should resolve base breadcrumbs with bid-breakdowns entry', (done) => {
      const dummyState = {} as RouterStateSnapshot;

      TestBed.runInInjectionContext(
        () =>
          bidBreakdownBreadcrumbResolver(routeFor(BID_BREAKDOWN_ROUTE_PATHS.LIST), dummyState) as Observable<
            BreadcrumbData[]
          >
      ).subscribe((breadcrumbsData) => {
        expect(breadcrumbsData).toEqual([
          projectsBreadCrumb,
          projectNameBreadCrumb,
          estimateBreadcrumb,
          { name: bidBreakdownsLabel, path: BID_BREAKDOWN_ROUTE_PATHS.LIST },
        ]);
        done();
      });
    });

    it('should not append definition name even when definition is selected', (done) => {
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);
      const dummyState = {} as RouterStateSnapshot;

      TestBed.runInInjectionContext(
        () =>
          bidBreakdownBreadcrumbResolver(routeFor(BID_BREAKDOWN_ROUTE_PATHS.LIST), dummyState) as Observable<
            BreadcrumbData[]
          >
      ).subscribe((breadcrumbsData) => {
        expect(breadcrumbsData).toHaveLength(4);
        done();
      });
    });
  });

  describe(`VIEW route (${BID_BREAKDOWN_ROUTE_PATHS.VIEW})`, () => {
    it('should not append definition name when no definition is selected', (done) => {
      const dummyState = {} as RouterStateSnapshot;

      TestBed.runInInjectionContext(
        () =>
          bidBreakdownBreadcrumbResolver(routeFor(BID_BREAKDOWN_ROUTE_PATHS.VIEW), dummyState) as Observable<
            BreadcrumbData[]
          >
      ).subscribe((breadcrumbsData) => {
        expect(breadcrumbsData).toHaveLength(4);
        done();
      });
    });

    it('should append definition name when a definition is selected', (done) => {
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);
      const dummyState = {} as RouterStateSnapshot;

      TestBed.runInInjectionContext(
        () =>
          bidBreakdownBreadcrumbResolver(routeFor(BID_BREAKDOWN_ROUTE_PATHS.VIEW), dummyState) as Observable<
            BreadcrumbData[]
          >
      ).subscribe((breadcrumbsData) => {
        expect(breadcrumbsData).toEqual([
          projectsBreadCrumb,
          projectNameBreadCrumb,
          estimateBreadcrumb,
          { name: bidBreakdownsLabel, path: BID_BREAKDOWN_ROUTE_PATHS.LIST },
          { name: mockBidBreakdownDefinition.name },
        ]);
        done();
      });
    });
  });

  describe(`REPORT route (${BID_BREAKDOWN_ROUTE_PATHS.REPORT})`, () => {
    it('should append definition name with VIEW parentUrl and report label', (done) => {
      selectedBidBreakdownDefinitionSignal.set(mockBidBreakdownDefinition);
      const dummyState = {} as RouterStateSnapshot;

      TestBed.runInInjectionContext(
        () =>
          bidBreakdownBreadcrumbResolver(routeFor(BID_BREAKDOWN_ROUTE_PATHS.REPORT), dummyState) as Observable<
            BreadcrumbData[]
          >
      ).subscribe((breadcrumbsData) => {
        expect(breadcrumbsData).toEqual([
          projectsBreadCrumb,
          projectNameBreadCrumb,
          estimateBreadcrumb,
          { name: bidBreakdownsLabel, path: BID_BREAKDOWN_ROUTE_PATHS.LIST },
          { name: mockBidBreakdownDefinition.name, parentUrl: BID_BREAKDOWN_ROUTE_PATHS.VIEW },
          { name: reportLabel },
        ]);
        done();
      });
    });
  });
});
