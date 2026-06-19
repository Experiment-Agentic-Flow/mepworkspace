import { TestBed } from '@angular/core/testing';
import {
  AllocationMethod,
  BidBreakdown,
  BidBreakdownDefinition,
  CalculationStatus,
} from '@hcworkspace/hcui/bid-breakdowns/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownFacade } from './bid-breakdown.facade';
import { initialBidBreakdownState } from './bid-breakdown.reducer';
import { bidBreakdownQuery } from './bid-breakdown.selectors';

describe('BidBreakdownFacade', () => {
  let facade: BidBreakdownFacade;
  let store: MockStore;

  const mockBidBreakdowns: BidBreakdownDefinition[] = [
    {
      id: '1',
      estimateId: 'est-1',
      name: 'System',
      groupedBy: ['System'],
      roundTotal: 10,
      autoAllocationMethod: 'Labour',
    },
    {
      id: '2',
      estimateId: 'est-1',
      name: 'Unit',
      groupedBy: ['UnitPrice'],
      roundTotal: 1000,
      autoAllocationMethod: 'Material',
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        BidBreakdownFacade,
        provideMockStore({
          initialState: {
            bidBreakdown: initialBidBreakdownState,
          },
        }),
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
        groupedBy: ['UnitPrice'],
        roundTotal: 1000,
        autoAllocationMethod: 'Material',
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
        groupedBy: ['System'],
        roundTotal: 10,
        autoAllocationMethod: 'Labour' as AllocationMethod,
      };

      facade.selectBidBreakdownDefinition(bidBreakdownDefinition);

      expect(dispatchSpy).toHaveBeenCalledWith(
        BidBreakdownActions.selectBidBreakdownDefinition({ bidBreakdownDefinition })
      );
    });

    it('should select bidBreakdownsLoaded state as false', () => {
      store.overrideSelector(bidBreakdownQuery.getBidBreakdownsLoaded, false);
      store.refreshState();

      expect(facade.bidBreakdownsLoaded()).toBe(false);
    });

    it('should select bidBreakdowns', () => {
      const mockBreakdowns = [
        {
          id: 'bd-1',
          description: 'Test Breakdown',
        },
      ] as BidBreakdown[];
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

  describe('loadBidBreakdowns', () => {
    it('should dispatch loadBidBreakdowns action with the provided bidBreakdownDefinitionId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const bidBreakdownDefinitionId = 'definition-1';

      facade.loadBidBreakdowns(bidBreakdownDefinitionId);

      expect(dispatchSpy).toHaveBeenCalledWith(BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId }));
    });
  });

  describe('getCalculationStatus', () => {
    it('should dispatch getCalculationStatus action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getCalculationStatus();

      expect(dispatchSpy).toHaveBeenCalledWith(BidBreakdownActions.getCalculationStatus());
    });

    it('should select calculationStatus from store', () => {
      const mockStatus: CalculationStatus = { estimateId: 'est-1', currentState: 'Completed' };
      store.overrideSelector(bidBreakdownQuery.getCalculationStatus, mockStatus.currentState);
      store.refreshState();

      expect(facade.calculationStatus()).toEqual(mockStatus.currentState);
    });
  });

  describe('createBidBreakdownCalculationHub', () => {
    it('should dispatch createBidBreakdownCalculationHub action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.createBidBreakdownCalculationHub();

      expect(dispatchSpy).toHaveBeenCalledWith(BidBreakdownActions.createBidBreakdownCalculationHub());
    });
  });

  describe('stopBidBreakdownCalculationHub', () => {
    it('should dispatch stopBidBreakdownCalculationHub action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.stopBidBreakdownCalculationHub();

      expect(dispatchSpy).toHaveBeenCalledWith(BidBreakdownActions.stopBidBreakdownCalculationHub());
    });
  });
});
