import {
  LaborLoaded, RentalEquipmentUpdated, GeneralExpenseUpdated, SubContractorUpdated, MaterialPricingUpdated, LaborPricingUpdated,
  FinalPricingTotalsUpdated, ResetFinalPricing, LaborStarted, LaborStartedError, TotalLaborLoaded, LaborLoadError, CreateLaborPayloadModelSaved,
  CreateLaborPayloadModelSaveError, EquipmentLoaded, EquipmentLoadError, CreateEquipmentPayloadModelSaved, GeneralExpenseLoaded,
  GeneralExpenseLoadError, CreateGeneralExpensePayloadModelSaved, CreateGeneralExpensePayloadModelSaveError, SubLoaded, SubLoadError,
  CreateSubPayloadModelSaved, CreateSubPayloadModelSaveError, FinalPricingLoaded, FinalPricingLoadError, CreateFinalPricingPayloadModelSaved,
  CreateFinalPricingPayloadModelSaveError, BreakdownLoaded, CreateBreakdownPayloadModelSaved, CreateBreakdownPayloadModelSaveError,
  CreateEquipmentPayloadModelSaveError, UpdateRentalEquipmentPricingModel, CreateSubPayloadModel, UpdateMaterialPricingModel, UpdateLaborPricingModel, UpdateTotals, UpdateGeneralExpensePricingModel, UpdateSubContractorsPricingModel, LoadTotalLaborFromLineItemSuccess, LoadTotalPriceFromLineItemSuccess, LoadLaborDetailFromLineItemSuccess, UnloadEquipment, UnloadGeneralExpense, UnloadSubcontractors
} from './closeout.actions';
import { CloseoutState, initialCloseoutState, closeoutReducer, LaborSection } from './closeout.reducer';
import {
  LaborPayloadModel, FinalPricingAdjustmentResponse, FinalPricingTOMmodel, FinalPricingPayloadModel, BreakdownPayloadModel,
  EquipmentPayloadModel, GeneralExpensePayloadModel, ContractPayloadModel
} from '../models';

describe('Closeout Reducer', () => {
  let createLabor;
  let createBreakdown;
  let createEquipment;
  let createGeneralExpense;
  let createSub;
  let createFinalPricing;

  beforeEach(() => {
    createLabor = (id: string): LaborPayloadModel => (<any>{
      id: id,
      estimateId: null,
      rateType: null,
      crewItemList: null,
      indirectLaborCrewItemList: null,
      blended: null,
      crewCostPerHour: null,
      directLaborTotalHours: null,
      directLaborCostTotal: null,
      indirectLaborCostTotal: null,
      indirectLaborHoursTotal: null,
      totalHours: null,
      laborCostTotal: null,
      directStarted: false,
      indirectStarted: false,
      breakdownStarted: false
    });

    createBreakdown = (id: string): BreakdownPayloadModel => (<any>{
      id: id,
      estimateId: '',
      selectedBreakdown: null,
      globalFactors: [],
      systemBreakdowns: [],
      drawingBreakdowns: [],
      unfactoredLaborHours: 0,
      totalLaborFactor: 0,
      totalLaborHours: 0
    });

    createEquipment = (id: string): EquipmentPayloadModel => (<any>{
      id: id,
      estimateId: '',
      equipmentList: [],
      equipmentInitialCost: 0,
      equipmentTotalCost: 0
    });

    createGeneralExpense = (id: string): GeneralExpensePayloadModel => (<any>{
      id: id,
      estimateId: '',
      generalExpenseList: [],
      generalExpenseInitialCost: 0,
      generalExpenseTotalCost: 0
    });

    createSub = (id: string): ContractPayloadModel => (<any>{
      id: id,
      estimateId: '',
      groups: []
    });

    createFinalPricing = (id: string): FinalPricingPayloadModel => (<any>{
      id: id,
      estimateId: null,
      footerTax: 0,
      footerOverhead: 0,
      footerMarkup: 0,
      footerProjectTotal: 0,
      materialPricing: null,
      laborPricing: null,
      rentalEquipmentPricing: null,
      generalExpensePricing: null,
      subContractorsPricing: null,
    });
  });

  describe('valid Closeout actions ', () => {
    // Labor
    describe('LaborStarted', () => {
      it('should set directStarted to true', () => {
        const state = { labor: { directStarted: false } };
        const action = new LaborStarted(LaborSection.Direct);
        const result: CloseoutState = closeoutReducer(<any>state, action);
        expect(result.labor.directStarted).toEqual(true);
      });

      it('should set breakdownStarted to true', () => {
        const state = { labor: { breakdownStarted: false } };
        const action = new LaborStarted(LaborSection.Breakdown);
        const result: CloseoutState = closeoutReducer(<any>state, action);
        expect(result.labor.breakdownStarted).toEqual(true);
      });

      it('should set indirectStarted to true', () => {
        const state = { labor: { indirectStarted: false } };
        const action = new LaborStarted(LaborSection.Indirect);
        const result: CloseoutState = closeoutReducer(<any>state, action);
        expect(result.labor.indirectStarted).toEqual(true);
      });
    });

    it('LaborStartedError should set labor to null', () => {
      const action = new LaborStartedError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.labor).toBeNull();
    });

    it('LaborLoaded should set labor and laborLoaded true', () => {
      const labor = createLabor('BBB');
      const action = new LaborLoaded(labor);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.laborLoaded).toEqual(true);
      expect(result.labor.id).toEqual('BBB');
    });

    it('TotalLaborLoaded should set labor, breakdown, and set loaded true', () => {
      const mockTotalLabor = {
        labor: createLabor('BBB'),
        breakdown: createBreakdown('AAA')
      }
      const action = new TotalLaborLoaded(mockTotalLabor);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.labor.id).toEqual('BBB');
      expect(result.breakdown.id).toEqual('AAA');
      expect(result.laborLoaded).toEqual(true);
      expect(result.breakdownLoaded).toEqual(true);
    });

    it('LaborLoadError should set laborLaoded to false', () => {
      const action = new LaborLoadError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.laborLoaded).toEqual(false);
    });

    it('CreateLaborPayloadModelSaved should set labor and laborLoaded true', () => {
      const labor = createLabor('BBB');
      const action = new CreateLaborPayloadModelSaved(labor);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.labor.id).toEqual('BBB');
      expect(result.laborLoaded).toEqual(true);
    });

    it('CreateLaborPayloadModelSaveError should set laborLaoded to false', () => {
      const action = new CreateLaborPayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.laborLoaded).toEqual(false);
    });

    // Equipment
    it('EquipmentLoaded should set equipment and equipmentLoaded true', () => {
      const equipment = createEquipment('CCC');
      const action = new EquipmentLoaded(equipment);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(true);
      expect(result.equipment.id).toEqual('CCC');
    });

    it('EquipmentLoadError should set equipmentLoaded to false', () => {
      const action = new EquipmentLoadError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(false);
    });

    it('CreateEquipmentPayloadModelSaved should set equipment and equipmentLoaded true', () => {
      const equipment = createEquipment('CCC');
      const action = new CreateEquipmentPayloadModelSaved(equipment);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(true);
      expect(result.equipment.id).toEqual('CCC');
    });

    it('CreateEquipmentPayloadModelSaveError should set equipmentLoaded to false', () => {
      const action = new CreateEquipmentPayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(false);
    });

    it('UnloadEquipment should set equipmentLoaded to false', () => {
      const action = new UnloadEquipment();
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(false);
    });

    // General expense
    it('GeneralExpenseLoaded should set general expense and generalExpenseLoaded true', () => {
      const ge = createGeneralExpense('DDD');
      const action = new GeneralExpenseLoaded(ge);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.generalExpenseLoaded).toEqual(true);
      expect(result.generalExpense.id).toEqual('DDD');
    });

    it('GeneralExpenseLoadError should set generalExpenseLoaded to false', () => {
      const action = new GeneralExpenseLoadError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.generalExpenseLoaded).toEqual(false);
    });

    it('CreateGeneralExpensePayloadModelSaved should set general expense and generalExpenseLoaded true', () => {
      const ge = createGeneralExpense('DDD');
      const action = new CreateGeneralExpensePayloadModelSaved(ge);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.generalExpenseLoaded).toEqual(true);
      expect(result.generalExpense.id).toEqual('DDD');
    });

    it('CreateGeneralExpensePayloadModelSaveError should set generalExpenseLoaded to false', () => {
      const action = new CreateGeneralExpensePayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.generalExpenseLoaded).toEqual(false);
    });

    it('UnloadGeneralExpense should set generalExpenseLoaded to false', () => {
      const action = new UnloadGeneralExpense();
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.generalExpenseLoaded).toEqual(false);
    });

    // Subs
    it('SubLoaded should set sub and subLoaded true', () => {
      const sub = createSub('EEE');
      const action = new SubLoaded(sub);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subLoaded).toEqual(true);
      expect(result.sub.id).toEqual('EEE');
    });

    it('UnloadSubcontractors should set subLoaded to false', () => {
      const action = new UnloadSubcontractors();
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subLoaded).toEqual(false);
    });

    it('SubLoadError should set subLoaded to false', () => {
      const action = new SubLoadError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subLoaded).toEqual(false);
    });

    it('CreateSubPayloadModel should set sub and subLoaded true', () => {
      const sub = createSub('EEE');
      const action = new CreateSubPayloadModel(sub);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subSaving).toEqual(true);
    });

    it('CreateSubPayloadModelSaved should set sub and subLoaded true', () => {
      const sub = createSub('EEE');
      const action = new CreateSubPayloadModelSaved(sub);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subLoaded).toEqual(true);
      expect(result.sub.id).toEqual('EEE');
    });

    it('CreateSubPayloadModelSaveError should set subLoaded to false', () => {
      const action = new CreateSubPayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subLoaded).toEqual(false);
    });

    // Final pricing
    it('FinalPricingLoaded should set finalPricing and finalPricingLoaded true', () => {
      const finalPricing = createFinalPricing('FFF');
      const action = new FinalPricingLoaded(finalPricing);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricingLoaded).toEqual(true);
      expect(result.finalPricing.id).toEqual('FFF');
    });

    it('FinalPricingLoadError should set finalPricingLoaded to false', () => {
      const action = new FinalPricingLoadError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricingLoaded).toEqual(false);
    });

    it('CreateFinalPricingPayloadModelSaved should set finalPricing and finalPricingLoaded true', () => {
      const finalPricing = createFinalPricing('FFF');
      const action = new CreateFinalPricingPayloadModelSaved(finalPricing);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricingLoaded).toEqual(true);
      expect(result.finalPricing.id).toEqual('FFF');
    });

    it('CreateFinalPricingPayloadModelSaveError should set finalPricingLoaded to false', () => {
      const action = new CreateFinalPricingPayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricingLoaded).toEqual(false);
      expect(result.isBusy).toBeFalsy();
    });

    // Breakdown
    it('BreakdownLoaded should set breakdown and breakdownLoaded true', () => {
      const breakdown = createBreakdown('GGG');
      const action = new BreakdownLoaded(breakdown);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.breakdownLoaded).toEqual(true);
      expect(result.breakdown.id).toEqual('GGG');
    });

    it('CreateBreakdownPayloadModelSaved should set breakdown and breakdownLoaded true', () => {
      const breakdown = createBreakdown('GGG');
      const action = new CreateBreakdownPayloadModelSaved(breakdown);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.breakdownLoaded).toEqual(true);
      expect(result.breakdown.id).toEqual('GGG');
    });

    it('CreateBreakdownPayloadModelSaveError should set breakdownLoaded to false', () => {
      const action = new CreateBreakdownPayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.breakdownLoaded).toEqual(false);
    });

    // Updates
    it('UpdateRentalEquipmentPricingModel should set rentalEquipmentAdjusted to false and isBusy true', () => {
      const action = new UpdateRentalEquipmentPricingModel(<any>{});
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.rentalEquipmentAdjusted).toEqual(false);
      expect(result.isBusy).toBeTruthy();
    });


    it('UpdateMaterialPricingModel should set isBusy true', () => {
      const action = new UpdateMaterialPricingModel(null);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.isBusy).toBeTruthy();
    });


    it('should update state after adjusting rental equipment', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel
      };
      const payload: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };
      const action = new RentalEquipmentUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.rentalEquipmentPricing.adjustment).toEqual(1);
      expect(result.isBusy).toBeFalsy();
    });

    it('should update state after adjusting general expense', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel
      };
      const payload: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };
      const action = new GeneralExpenseUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.generalExpensePricing.adjustment).toEqual(1);
      expect(result.isBusy).toBeFalsy();
    });
    it('UpdateGeneralExpensePricingModel should set isBusy true', () => {
      const action = new UpdateGeneralExpensePricingModel(null);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.isBusy).toBeTruthy();
    });

    it('UpdateSubContractorsPricingModel should set isBusy true', () => {
      const action = new UpdateSubContractorsPricingModel(null);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.isBusy).toBeTruthy();
    });

    it('should update state after adjusting subcontractor', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel
      };
      const payload: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };
      const action = new SubContractorUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.subContractorsPricing.adjustment).toEqual(1);
      expect(result.isBusy).toBeFalsy();
    });

    it('should update state after adjusting final material', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel
      };
      const payload: FinalPricingTOMmodel = { tax: 0, overhead: 0, markup: 0, total: 10, projectTotal: 100 };
      const action = new MaterialPricingUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.materialPricing.total).toEqual(10);
      expect(result.isBusy).toBeFalsy();
    });

    it('UpdateLaborPricingModel should set isBusy true', () => {
      const action = new UpdateLaborPricingModel(null);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.isBusy).toBeTruthy();
    });

    it('should update state after adjusting final labor', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel
      };
      const payload: FinalPricingTOMmodel = { tax: 0, overhead: 0, markup: 0, total: 10, projectTotal: 100 };
      const action = new LaborPricingUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.laborPricing.total).toEqual(10);
      expect(result.isBusy).toBeFalsy();
    });

    it('UpdateTotals should set isBusy true', () => {
      const action = new UpdateTotals(null);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.isBusy).toBeTruthy();
    });

    it('should update state after adjusting final totals', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel
      };
      const payload: FinalPricingTOMmodel = { tax: 0, overhead: 0, markup: 0, total: 10, projectTotal: 100 };
      const action = new FinalPricingTotalsUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.footerProjectTotal).toEqual(100);
      expect(result.isBusy).toBeFalsy();
    });

    it('should update state after performing a reset of final pricing data', () => {
      const mockState = { ...initialCloseoutState, finalPricing: {} as FinalPricingPayloadModel, finalTotalsUpdated: true }
      const action = new ResetFinalPricing();
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing).toBeNull();
      expect(result.finalTotalsUpdated).toEqual(false);
    });

    it('should update the labor information with the specified values', () => {
      const action = new LoadTotalLaborFromLineItemSuccess(1);
      const updatedState: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(updatedState.lineItemTotalLabor).toEqual(1);
    });

    it('should update the price information with the specified values', () => {
      const action = new LoadTotalPriceFromLineItemSuccess(1);
      const updatedState: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(updatedState.lineItemTotalPrice).toEqual(1);
    });

    it('should update the breakdowns information with the specified values', () => {
      const action = new LoadLaborDetailFromLineItemSuccess({ drawingBreakdowns: [], wbsBreakdowns: [] });
      const updatedState: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(updatedState.lineItemDrawingBreakdowns).toEqual([]);
      expect(updatedState.lineItemWbsBreakdowns).toEqual([]);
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
