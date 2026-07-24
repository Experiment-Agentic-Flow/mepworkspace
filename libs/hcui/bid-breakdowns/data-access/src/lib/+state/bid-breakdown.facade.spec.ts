import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  AllocationMethod,
  BidBreakdown,
  BidBreakdownDefinition,
  BidBreakdownGroupBy,
} from '@hcworkspace/hcui/bid-breakdowns/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownFacade } from './bid-breakdown.facade';
import { initialBidBreakdownState } from './bid-breakdown.reducer';
import { bidBreakdownQuery } from './bid-breakdown.selectors';

describe('BidBreakdownFacade', () => {
  let facade: BidBreakdownFacade;
  let store: MockStore;
  let estimatesApi: EstimatesApi;

  const mockBidBreakdowns: BidBreakdownDefinition[] = [
    {
      id: '1',
      estimateId: 'est-1',
      name: 'System',
      groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
      roundTotal: 10,
      autoAllocationMethod: 'Labour' as AllocationMethod,
    },
    {
      id: '2',
      estimateId: 'est-1',
      name: 'Unit',
      groupedBy: [{ fieldName: 'UnitPrice' }] as BidBreakdownGroupBy[],
      roundTotal: 1000,
      autoAllocationMethod: 'Material' as AllocationMethod,
    },
  ];

  beforeEach(() => {
    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimateId = signal('estimate-123');

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownFacade,
        provideMockStore({
          initialState: {
            bidBreakdown: initialBidBreakdownState,
          },
        }),
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });

    facade = TestBed.inject(BidBreakdownFacade);
    store = TestBed.inject(MockStore);
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  describe('loadBidBreakdownDefinitions', () => {
    it('should dispatch loadBidBreakdownDefinitions action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.loadBidBreakdownDefinitions();

      expect(dispatchSpy).toHaveBeenCalledWith(BidBreakdownActions.loadBidBreakdownDefinitions());
    });
  });

  describe('selectors', () => {
    it('should select loaded state', () => {
      store.overrideSelector(bidBreakdownQuery.getBidBreakdownDefinitionsLoaded, true);
      store.refreshState();

      expect(facade.bidBreakdownDefinitionsLoaded()).toBe(true);
    });

    it('should select bid breakdowns', () => {
      store.overrideSelector(bidBreakdownQuery.getBidBreakdownDefinitions, mockBidBreakdowns);
      store.refreshState();

      expect(facade.bidBreakdownDefinitions()).toEqual(mockBidBreakdowns);
    });

    it('should get currently selected bid breakdown item', () => {
      const selectedItem: BidBreakdownDefinition = {
        id: '2',
        estimateId: 'est-1',
        name: 'Unit',
        groupedBy: [{ fieldName: 'UnitPrice' }] as BidBreakdownGroupBy[],
        roundTotal: 1000,
        autoAllocationMethod: 'Material' as AllocationMethod,
      };
      store.overrideSelector(bidBreakdownQuery.getSelectedBidBreakdownDefinition, selectedItem);
      store.refreshState();

      expect(facade.selectedBidBreakdownDefinition()).toEqual(selectedItem);
    });

    it('should return null when no item is selected', () => {
      store.overrideSelector(bidBreakdownQuery.getSelectedBidBreakdownDefinition, null);
      store.refreshState();

      expect(facade.selectedBidBreakdownDefinition()).toBeNull();
    });

    it('should dispatch selectedBidBreakdownDefinition action with the provided item', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const bidBreakdownDefinition: BidBreakdownDefinition = {
        id: '1',
        estimateId: 'est-1',
        name: 'System',
        groupedBy: [{ fieldName: 'System' }] as BidBreakdownGroupBy[],
        roundTotal: 10,
        autoAllocationMethod: 'Labour' as AllocationMethod,
      };

      facade.selectBidBreakdownDefinition(bidBreakdownDefinition);

      expect(dispatchSpy).toHaveBeenCalledWith(
        BidBreakdownActions.selectBidBreakdownDefinition({ bidBreakdownDefinition })
      );
    });

    it('should select bidBreakdowns', () => {
      const mockBreakdowns = [
        {
          id: 'bd-1',
          description: 'Test Breakdown',
        } as BidBreakdown,
      ];
      store.overrideSelector(bidBreakdownQuery.getBidBreakdowns, mockBreakdowns);
      store.refreshState();

      expect(facade.bidBreakdowns()).toEqual(mockBreakdowns);
    });

    it('should return empty array when no bidBreakdowns exist', () => {
      store.overrideSelector(bidBreakdownQuery.getBidBreakdowns, []);
      store.refreshState();

      expect(facade.bidBreakdowns()).toEqual([]);
    });
  });

  describe('stopBidBreakdownCalculationHub', () => {
    it('should dispatch stopBidBreakdownCalculationHub with the active hub estimateId', () => {
      store.overrideSelector(bidBreakdownQuery.getActiveHubEstimateId, 'est-active');
      store.refreshState();
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.stopBidBreakdownCalculationHub();

      expect(dispatchSpy).toHaveBeenCalledWith(
        BidBreakdownActions.stopBidBreakdownCalculationHub({ estimateId: 'est-active' })
      );
    });

    it('should fall back to the currently selected estimateId when no hub is active', () => {
      store.overrideSelector(bidBreakdownQuery.getActiveHubEstimateId, null);
      store.refreshState();
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.stopBidBreakdownCalculationHub();

      expect(dispatchSpy).toHaveBeenCalledWith(
        BidBreakdownActions.stopBidBreakdownCalculationHub({ estimateId: 'estimate-123' })
      );
    });
  });

  describe('initBidBreakdownView', () => {
    it('should dispatch initBidBreakdownView action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.initBidBreakdownView();

      expect(dispatchSpy).toHaveBeenCalledWith(BidBreakdownActions.initBidBreakdownView());
    });
  });
});
