import { LaborLoaded, RentalEquipmentUpdated, GeneralExpenseUpdated, SubContractorUpdated, MaterialPricingUpdated, LaborPricingUpdated, FinalPricingTotalsUpdated, ResetFinalPricing } from './closeout.actions';
import { CloseoutState, initialCloseoutState, closeoutReducer } from './closeout.reducer';
import { LaborPayloadModel, FinalPricingAdjustmentResponse, FinalPricingTOMmodel, FinalPricingPayloadModel } from '@hcworkspace/data-models/estimate-models';

describe('Closeout Reducer', () => {
  const getCloseoutId = it => it['id'];
  let createCloseout: any = null;

  beforeEach(() => {
    createCloseout = (id: string): LaborPayloadModel => ({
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
      breakdownStarted: false
      });
  });

  describe('valid Closeout actions ', () => {
    it('should return set the list of known Closeout', () => {
      const closeouts = createCloseout('PRODUCT-zzz');
      const action = new LaborLoaded(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.laborLoaded).toBe(true);
      expect(result.labor).toBeTruthy();
      expect(result.labor.id).toBe('PRODUCT-zzz');
    });

    it('should update state after adjusting rental equipment', () => {
      const payload : FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100};
      const action = new RentalEquipmentUpdated(payload);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricing.rentalEquipmentPricing.adjustment).toEqual(1);
    });

    it('should update state after adjusting general expense', () => {
      const payload : FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100};
      const action = new GeneralExpenseUpdated(payload);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricing.generalExpensePricing.adjustment).toEqual(1);
    });

    it('should update state after adjusting subcontractor', () => {
      const payload : FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100};
      const action = new SubContractorUpdated(payload);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricing.subContractorsPricing.adjustment).toEqual(1);
    });

    it('should update state after adjusting final material', () => {
      const payload : FinalPricingTOMmodel = { tax: 0, overhead: 0, markup: 0, total: 10, projectTotal: 100};
      const action = new MaterialPricingUpdated(payload);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricing.materialPricing.total).toEqual(10);
    });

    it('should update state after adjusting final labor', () => {
      const payload : FinalPricingTOMmodel = { tax: 0, overhead: 0, markup: 0, total: 10, projectTotal: 100};
      const action = new LaborPricingUpdated(payload);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricing.laborPricing.total).toEqual(10);
    });

    it('should update state after adjusting final totals', () => {
      const payload : FinalPricingTOMmodel = { tax: 0, overhead: 0, markup: 0, total: 10, projectTotal: 100};
      const action = new FinalPricingTotalsUpdated(payload);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricing.footerProjectTotal).toEqual(100);
    });

    it('should update state after performing a reset of final pricing data', () => {
      const mockState = {...initialCloseoutState, finalPricing: {} as FinalPricingPayloadModel, finalTotalsUpdated: true}
      const action = new ResetFinalPricing();
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing).toBeNull();
      expect(result.finalTotalsUpdated).toEqual(false);
    });

  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = closeoutReducer(initialCloseoutState, action);

      expect(result).toBe(initialCloseoutState);
    });
  });
});
