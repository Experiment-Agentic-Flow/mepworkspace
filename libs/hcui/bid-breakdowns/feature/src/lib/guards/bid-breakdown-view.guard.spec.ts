import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { MockService } from 'ng-mocks';
import { BID_BREAKDOWN_ROUTE_PATHS } from '../util/bid-breakdown-route-paths';
import { BidBreakdownViewGuard } from './bid-breakdown-view.guard';

describe('BidBreakdownViewGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => BidBreakdownViewGuard(...guardParameters));

  let facade: BidBreakdownFacade;
  let router: Router;
  let selectedBidBreakdownDefinitionSignal: WritableSignal<BidBreakdownDefinition | null>;

  const mockUrlTree = (path: string): UrlTree => ({ toString: () => path } as unknown as UrlTree);

  beforeEach(() => {
    selectedBidBreakdownDefinitionSignal = signal<BidBreakdownDefinition | null>(null);

    facade = MockService(BidBreakdownFacade, {
      selectedBidBreakdownDefinition: selectedBidBreakdownDefinitionSignal,
    });
    router = MockService(Router, {
      parseUrl: jest.fn((path: string) => mockUrlTree(path)),
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: BidBreakdownFacade, useValue: facade },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  describe('when selectedBidBreakdownDefinition is set', () => {
    it('should return true', () => {
      selectedBidBreakdownDefinitionSignal.set({ id: 'def-1', name: 'Test Breakdown' } as BidBreakdownDefinition);

      const result = executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);

      expect(result).toBe(true);
    });
  });

  describe('when selectedBidBreakdownDefinition is null', () => {
    it(`should redirect to ${BID_BREAKDOWN_ROUTE_PATHS.LIST} by default`, () => {
      const route = { data: {} } as ActivatedRouteSnapshot;

      executeGuard(route, {} as RouterStateSnapshot);

      expect(router.parseUrl).toHaveBeenCalledWith(BID_BREAKDOWN_ROUTE_PATHS.LIST);
    });

    it('should redirect to the custom redirectTo from route data when provided', () => {
      const route = {
        data: { bidBreakdownGuard: { redirectTo: BID_BREAKDOWN_ROUTE_PATHS.VIEW } },
      } as unknown as ActivatedRouteSnapshot;

      executeGuard(route, {} as RouterStateSnapshot);

      expect(router.parseUrl).toHaveBeenCalledWith(BID_BREAKDOWN_ROUTE_PATHS.VIEW);
    });

    it('should return a UrlTree (not true)', () => {
      const route = { data: {} } as ActivatedRouteSnapshot;

      const result = executeGuard(route, {} as RouterStateSnapshot);

      expect(result).not.toBe(true);
      expect(router.parseUrl).toHaveBeenCalledTimes(1);
    });
  });
});
