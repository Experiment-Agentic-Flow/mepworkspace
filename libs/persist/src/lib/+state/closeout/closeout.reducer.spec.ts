import { LaborLoaded, RentalEquipmentUpdated, GeneralExpenseUpdated, SubContractorUpdated, MaterialPricingUpdated, LaborPricingUpdated, FinalPricingTotalsUpdated, ResetFinalPricing, TotalLaborLoaded, LaborLoadError, CreateLaborPayloadModelSaved, CreateLaborPayloadModelSaveError, EquipmentLoaded, EquipmentLoadError, CreateEquipmentPayloadModelSaved, CreateEquipmentPayloadModelSaveError, GeneralExpenseLoaded, GeneralExpenseLoadError, CreateGeneralExpensePayloadModelSaved, CreateGeneralExpensePayloadModelSaveError, SubLoaded, SubLoadError, CreateSubPayloadModelSaved } from './closeout.actions';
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

    it('should set laborLoaded and breakdownLoaded to true on TotalLaborLoaded', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new TotalLaborLoaded(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.labor).toEqual(action.payload.labor);
      expect(result.breakdown).toEqual(action.payload.breakdown);
      expect(result.laborLoaded).toBe(true);
      expect(result.breakdownLoaded).toBe(true);
    });

    it('should set laborLoaded to false on LaborLoadError', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new LaborLoadError(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.laborLoaded).toBe(false);
    });

    it('should set laborLoaded to true on CreateLaborPayloadModelSaved', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new CreateLaborPayloadModelSaved(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.labor).toEqual(action.payload);
      expect(result.laborLoaded).toBe(true);
    });

    it('should set laborLoaded to false on CreateLaborPayloadModelSaveError', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new CreateLaborPayloadModelSaveError(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.laborLoaded).toBe(false);
    });

    it('should set equipmentLoaded to true on EquipmentLoaded', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new EquipmentLoaded(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.equipment).toEqual(action.payload);
      expect(result.equipmentLoaded).toBe(true);
    });

    it('should set equipmentLoaded to false on EquipmentLoadError', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new EquipmentLoadError(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.equipmentLoaded).toBe(false);
    });

    it('should set equipmentLoaded to true on CreateEquipmentPayloadModelSaved', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new CreateEquipmentPayloadModelSaved(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.equipment).toEqual(action.payload);
      expect(result.equipmentLoaded).toBe(true);
    });

    it('should set equipmentLoaded to false on CreateEquipmentPayloadModelSaveError', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new CreateEquipmentPayloadModelSaveError(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.equipmentLoaded).toBe(false);
    });

    it('should set generalExpenseLoaded to true on GeneralExpenseLoaded', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new GeneralExpenseLoaded(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.generalExpense).toEqual(action.payload);
      expect(result.generalExpenseLoaded).toBe(true);
    });

    it('should set generalExpenseLoaded to false on GeneralExpenseLoadError', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new GeneralExpenseLoadError(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.generalExpenseLoaded).toBe(false);
    });

    it('should set generalExpenseLoaded to true on CreateGeneralExpensePayloadModelSaved', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new CreateGeneralExpensePayloadModelSaved(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.generalExpense).toEqual(action.payload);
      expect(result.generalExpenseLoaded).toBe(true);
    });

    it('should set generalExpenseLoaded to false on CreateGeneralExpensePayloadModelSaveError', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new CreateGeneralExpensePayloadModelSaveError(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.generalExpenseLoaded).toBe(false);
    });

    it('should set subLoaded to true on SubLoaded', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new SubLoaded(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.sub).toEqual(action.payload);
      expect(result.subLoaded).toBe(true);
    });

    it('should set subLoaded to false on SubLoadError', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new SubLoadError(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.subLoaded).toBe(false);
    });

    it('should set subLoaded to true on CreateSubPayloadModelSaved', () => {
      const closeouts = createCloseout('PRODUCT-aaa');
      const action = new CreateSubPayloadModelSaved(closeouts);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(result.sub).toEqual(action.payload);
      expect(result.subLoaded).toBe(true);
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
