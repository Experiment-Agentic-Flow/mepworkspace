import { TestBed } from '@angular/core/testing';
import { AllocationMethod, BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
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
          description: 'Test Breakdown',
          total: 1000,
          totalPerQty: 100,
          quantity: 10,
          totalMaterialAndLabor: 800,
          material: 400,
          totalLaborHrs: 20,
          totalLabor: 400,
          labor: 300,
          laborHrs: 15,
          laborFact: 50,
          laborFactHrs: 3,
          indLabor: 50,
          indLaborHrs: 2,
          equipment: 50,
          genExp: 30,
          subcontractors: 20,
          quotes: 10,
          adjustments: 5,
          overhead: 40,
          markup: 45,
          materialPerQty: 40,
          totalLaborPerQty: 40,
          totalMaterialAndLaborPerQty: 80,
          equipmentPerQty: 5,
          genExpPerQty: 3,
          subcontractorsPerQty: 2,
          quotesPerQty: 1,
          overheadPerQty: 4,
          markupPerQty: 4.5,
          adjustmentsPerQty: 0.5,
        },
      ] as BidBreakdownView[];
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

  describe('clearSelectedBidBreakdownDefinition', () => {
    it('should dispatch clearSelectedBidBreakdownDefinition action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.clearSelectedBidBreakdownDefinition();

      expect(dispatchSpy).toHaveBeenCalledWith(BidBreakdownActions.clearSelectedBidBreakdownDefinition());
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
});
