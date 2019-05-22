import { CloseoutState } from './closeout.reducer';
import { closeoutQuery } from './closeout.selectors';
import { LaborPayloadModel, LaborRateType } from './models/labor';

describe('Closeout Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCloseoutId = it => it['id'];

  let storeState: any = null;

  beforeEach(() => {
    const createCloseout = (id: string): LaborPayloadModel => ({
      id: id,
      estimateId: null,
      rateType: null,
      crewItemList:  null,
      indirectLaborCrewItemList:  null,
      blended: null,
      crewCostPerHour:  null,
      directLaborTotalHours: null,
      directLaborCostTotal: null,
      indirectLaborCostTotal:null,
      indirectLaborHoursTotal: null,
      totalHours: null,
      laborCostTotal: null,
      directStarted: false,
      indirectStarted: false,
      breakdownStarted: false,
      factoredHours: null,
      totalCost: null

    });
    storeState = {
      closeout: {
        labor: createCloseout('PRODUCT-AAA'),
        //selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        laborLoaded: true,
        generalExpense: null,
        subContractors: null,
        finalPricing: null,
        selectedLaborTotalId: null,
        equipmentLoaded: true,
        generalExpenseLoaded: true,
        subContractorsLoaded: true,
        finalPricingLoaded: true
      }
    };
  });

  describe('Closeout Selectors', () => {
    it('getAllCloseout() should return the list of Closeout', () => {
      const results = closeoutQuery.getLabor(storeState);

      expect(results.id).toBe('PRODUCT-AAA');
    });


    it("getLoaded() should return the current 'loaded' status", () => {
      const result = closeoutQuery.getLoadedLabor(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = closeoutQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
