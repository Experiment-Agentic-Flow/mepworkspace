import {
  GeneralExpensePricingModel,
  LaborPricingModel,
  MaterialPricingModel,
  RentalEquipmentPricingModel,
  SubContractor,
  SubContractorGroup,
  SubContractorsPricingModel,
  QuotesPricingModel,
} from '@hcworkspace/hcui/closeout/data-access';
import {
  BreakdownPayloadModel,
  ContractPayloadModel,
  EquipmentPayloadModel,
  FinalPricingAdjustmentResponse,
  FinalPricingPayloadModel,
  FinalPricingTOMmodel,
  GeneralExpensePayloadModel,
  LaborPayloadModel,
} from '../models';
import * as CloseoutActions from './closeout.actions';
import { closeoutReducer, CloseoutState, initialCloseoutState, LaborSection } from './closeout.reducer';
import { CostAllocation, WbsCostAllocation } from '@hcworkspace/hcui/closeout/model';

describe('Closeout Reducer', () => {
  let createLabor;
  let createBreakdown;
  let createEquipment;
  let createGeneralExpense;
  let createSub;
  let createFinalPricing;
  const estimateId = '123451';

  beforeEach(() => {
    createLabor = (id: string): LaborPayloadModel =>
      <any>{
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
        breakdownStarted: false,
      };

    createBreakdown = (id: string): BreakdownPayloadModel =>
      <any>{
        id: id,
        estimateId: '',
        selectedBreakdown: null,
        globalFactors: [],
        systemBreakdowns: [],
        drawingBreakdowns: [],
        unfactoredLaborHours: 0,
        totalLaborFactor: 0,
        totalLaborHours: 0,
      };

    createEquipment = (id: string): EquipmentPayloadModel =>
      <any>{
        id: id,
        estimateId: '',
        equipmentList: [],
        equipmentInitialCost: 0,
        equipmentTotalCost: 0,
      };

    createGeneralExpense = (id: string): GeneralExpensePayloadModel =>
      <any>{
        id: id,
        estimateId: '',
        generalExpenseList: [],
        generalExpenseInitialCost: 0,
        generalExpenseTotalCost: 0,
      };

    createSub = (id: string): ContractPayloadModel =>
      <any>{
        id: id,
        estimateId: '',
        groups: [],
      };

    createFinalPricing = (id: string): FinalPricingPayloadModel =>
      <any>{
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
        quotesPricing: null,
      };
  });

  describe('valid Closeout actions ', () => {
    // Labor
    describe('LaborStarted', () => {
      it('should set directStarted to true', () => {
        const state = { labor: { directStarted: false } };
        const action = new CloseoutActions.LaborStarted(LaborSection.Direct);
        const result: CloseoutState = closeoutReducer(<any>state, action);
        expect(result.labor.directStarted).toEqual(true);
      });

      it('should set breakdownStarted to true', () => {
        const state = { labor: { breakdownStarted: false } };
        const action = new CloseoutActions.LaborStarted(LaborSection.Breakdown);
        const result: CloseoutState = closeoutReducer(<any>state, action);
        expect(result.labor.breakdownStarted).toEqual(true);
      });

      it('should set indirectStarted to true', () => {
        const state = { labor: { indirectStarted: false } };
        const action = new CloseoutActions.LaborStarted(LaborSection.Indirect);
        const result: CloseoutState = closeoutReducer(<any>state, action);
        expect(result.labor.indirectStarted).toEqual(true);
      });
    });

    it('LaborStartedError should set labor to null', () => {
      const action = new CloseoutActions.LaborStartedError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.labor).toBeNull();
    });

    it('LaborLoaded should set labor and laborLoaded true', () => {
      const labor = createLabor('BBB');
      const action = new CloseoutActions.LaborLoaded(labor);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.laborLoaded).toEqual(true);
      expect(result.labor.id).toEqual('BBB');
    });

    it('TotalLaborLoaded should set labor, breakdown, and set loaded true', () => {
      const mockTotalLabor = {
        labor: createLabor('BBB'),
        breakdown: createBreakdown('AAA'),
      };
      const action = new CloseoutActions.TotalLaborLoaded(mockTotalLabor);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.labor.id).toEqual('BBB');
      expect(result.breakdown.id).toEqual('AAA');
      expect(result.laborLoaded).toEqual(true);
      expect(result.breakdownLoaded).toEqual(true);
    });

    it('LaborLoadError should set laborLaoded to false', () => {
      const action = new CloseoutActions.LaborLoadError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.laborLoaded).toEqual(false);
    });

    it('CreateLaborPayloadModelSaved should set labor and laborLoaded true', () => {
      const labor = createLabor('BBB');
      const action = new CloseoutActions.CreateLaborPayloadModelSaved(labor);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.labor.id).toEqual('BBB');
      expect(result.laborLoaded).toEqual(true);
    });

    it('CreateLaborPayloadModelSaveError should set laborLaoded to false', () => {
      const action = new CloseoutActions.CreateLaborPayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.laborLoaded).toEqual(false);
    });

    // Equipment
    it('LoadEquipment should set equipment to null and equipmentLoaded to false', () => {
      const action = new CloseoutActions.LoadEquipment(estimateId);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(false);
      expect(result.equipment).toBeNull();
    });

    it('EquipmentLoaded should set equipment to received object from action and equipmentLoaded to true', () => {
      const equipment = createEquipment('CCC');
      const action = new CloseoutActions.EquipmentLoaded(equipment);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(true);
      expect(result.equipment.id).toEqual('CCC');
    });

    it('EquipmentLoadError should set equipmentLoaded to false', () => {
      const action = new CloseoutActions.EquipmentLoadError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(false);
    });

    it('CreateEquipmentPayloadModel should set equipment to null and equipmentLoaded to false', () => {
      const action = new CloseoutActions.CreateEquipmentPayloadModel({} as EquipmentPayloadModel);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(false);
      expect(result.equipment).toBeNull();
    });

    it('CreateEquipmentPayloadModelSaved should set equipment and equipmentLoaded true', () => {
      const equipment = createEquipment('CCC');
      const action = new CloseoutActions.CreateEquipmentPayloadModelSaved(equipment);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(true);
      expect(result.equipment.id).toEqual('CCC');
    });

    it('CreateEquipmentPayloadModelSaveError should set equipmentLoaded to false', () => {
      const action = new CloseoutActions.CreateEquipmentPayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(false);
    });

    it('UnloadEquipment should set equipment to null and equipmentLoaded to false', () => {
      const action = new CloseoutActions.UnloadEquipment();
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.equipmentLoaded).toEqual(false);
      expect(result.equipment).toBeNull();
    });

    // General expense
    it('GeneralExpenseLoaded should set general expense and generalExpenseLoaded true', () => {
      const ge = createGeneralExpense('DDD');
      const action = new CloseoutActions.GeneralExpenseLoaded(ge);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.generalExpenseLoaded).toEqual(true);
      expect(result.generalExpense.id).toEqual('DDD');
    });

    it('GeneralExpenseLoadError should set generalExpenseLoaded to false', () => {
      const action = new CloseoutActions.GeneralExpenseLoadError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.generalExpenseLoaded).toEqual(false);
    });

    it('CreateGeneralExpensePayloadModelSaved should set general expense and generalExpenseLoaded true', () => {
      const ge = createGeneralExpense('DDD');
      const action = new CloseoutActions.CreateGeneralExpensePayloadModelSaved(ge);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.generalExpenseLoaded).toEqual(true);
      expect(result.generalExpense.id).toEqual('DDD');
    });

    it('CreateGeneralExpensePayloadModelSaveError should set generalExpenseLoaded to false', () => {
      const action = new CloseoutActions.CreateGeneralExpensePayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.generalExpenseLoaded).toEqual(false);
    });

    it('UnloadGeneralExpense should set generalExpenseLoaded to false', () => {
      const action = new CloseoutActions.UnloadGeneralExpense();
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.generalExpenseLoaded).toEqual(false);
    });

    // Subs
    it('SubLoaded should set sub and subLoaded true', () => {
      const sub = createSub('EEE');
      const action = new CloseoutActions.SubLoaded(sub);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subLoaded).toEqual(true);
      expect(result.sub.id).toEqual('EEE');
    });

    it('UnloadSubcontractors should set subLoaded to false', () => {
      const action = new CloseoutActions.UnloadSubcontractors();
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subLoaded).toEqual(false);
    });

    it('SubLoadError should set subLoaded to false', () => {
      const action = new CloseoutActions.SubLoadError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subLoaded).toEqual(false);
    });

    it('CreateSubPayloadModel should set sub and subLoaded true', () => {
      const sub = createSub('EEE');
      const action = new CloseoutActions.CreateSubPayloadModel(sub);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subSaving).toEqual(true);
    });

    it('CreateSubPayloadModelSaved should set sub and subLoaded true', () => {
      const sub = createSub('EEE');
      const action = new CloseoutActions.CreateSubPayloadModelSaved(sub);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subLoaded).toEqual(true);
      expect(result.sub.id).toEqual('EEE');
    });

    it('CreateSubPayloadModelSaveError should set subLoaded to false', () => {
      const action = new CloseoutActions.CreateSubPayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.subLoaded).toEqual(false);
    });

    it('UpdateSubPayloadState should update the state of the sub payload', () => {
      const expectedSub: ContractPayloadModel = {
        id: '123',
        estimateId: '',
        groups: [
          <SubContractorGroup>{
            id: 'new',
            name: 'existing',
            subtotal: 0,
            tax: 0,
            markup: 0,
            overhead: 0,
            calculated: false,
            subContractors: [
              <SubContractor>{
                id: null,
                name: 'empty',
                using: false,
                lumpSum: 0,
                deleted: false,
                active: false,
              },
            ],
            total: 0,
            deleted: false,
          },
        ],
      };
      const subContractorsGroup: SubContractorGroup = {
        id: 'new',
        name: 'existing',
        subtotal: 0,
        tax: 0,
        markup: 0,
        overhead: 0,
        calculated: false,
        subContractors: [
          <SubContractor>{
            id: 'update',
            name: 'empty',
            using: false,
            lumpSum: 0,
            deleted: false,
            active: false,
          },
        ],
        total: 0,
        deleted: false,
      };
      const estimateId = 'estimate';

      const action = CloseoutActions.updateSubPayloadState({
        contractPayload: expectedSub,
        subContractorGroup: subContractorsGroup,
        estimateId: estimateId,
      });
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.sub.estimateId).toEqual(estimateId);
      expect(result.sub.groups[0].subContractors[0].id).toEqual('update');
    });

    // Final pricing
    it('FinalPricingLoaded should set finalPricing and finalPricingLoaded true', () => {
      const finalPricing = createFinalPricing('FFF');
      const action = new CloseoutActions.FinalPricingLoaded(finalPricing);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricingLoaded).toEqual(true);
      expect(result.finalPricing.id).toEqual('FFF');
    });

    it('FinalPricingLoadError should set finalPricingLoaded to false', () => {
      const action = new CloseoutActions.FinalPricingLoadError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricingLoaded).toEqual(false);
    });

    it('CreateFinalPricingPayloadModelSaved should set finalPricing and finalPricingLoaded true', () => {
      const finalPricing = createFinalPricing('FFF');
      const action = new CloseoutActions.CreateFinalPricingPayloadModelSaved(finalPricing);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricingLoaded).toEqual(true);
      expect(result.finalPricing.id).toEqual('FFF');
    });

    it('CreateFinalPricingPayloadModelSaveError should set finalPricingLoaded to false', () => {
      const action = new CloseoutActions.CreateFinalPricingPayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.finalPricingLoaded).toEqual(false);
      expect(result.isBusy).toBeFalsy();
    });

    // Breakdown
    it('BreakdownLoaded should set breakdown and breakdownLoaded true', () => {
      const breakdown = createBreakdown('GGG');
      const action = new CloseoutActions.BreakdownLoaded(breakdown);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.breakdownLoaded).toEqual(true);
      expect(result.breakdown.id).toEqual('GGG');
    });

    it('CreateBreakdownPayloadModelSaved should set breakdown and breakdownLoaded true', () => {
      const breakdown = createBreakdown('GGG');
      const action = new CloseoutActions.CreateBreakdownPayloadModelSaved(breakdown);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.breakdownLoaded).toEqual(true);
      expect(result.breakdown.id).toEqual('GGG');
    });

    it('CreateBreakdownPayloadModelSaveError should set breakdownLoaded to false', () => {
      const action = new CloseoutActions.CreateBreakdownPayloadModelSaveError('error');
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.breakdownLoaded).toEqual(false);
    });

    // Updates
    it('UpdateRentalEquipmentPricingModel should set rentalEquipmentAdjusted to false and isBusy true', () => {
      const action = new CloseoutActions.UpdateRentalEquipmentPricingModel(<any>{});
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.rentalEquipmentAdjusted).toEqual(false);
      expect(result.isBusy).toBeTruthy();
    });

    it('UpdateMaterialPricingModel should set isBusy true', () => {
      const action = new CloseoutActions.UpdateMaterialPricingModel(null);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.isBusy).toBeTruthy();
    });

    it('should update state after adjusting rental equipment', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
      };
      const payload: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };
      const action = new CloseoutActions.RentalEquipmentUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.rentalEquipmentPricing.adjustment).toEqual(1);
      expect(result.isBusy).toBeFalsy();
    });

    it('should update state after adjusting general expense', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
      };
      const payload: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };
      const action = new CloseoutActions.GeneralExpenseUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.generalExpensePricing.adjustment).toEqual(1);
      expect(result.isBusy).toBeFalsy();
    });
    it('UpdateGeneralExpensePricingModel should set isBusy true', () => {
      const action = new CloseoutActions.UpdateGeneralExpensePricingModel(null);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.isBusy).toBeTruthy();
    });

    it('UpdateSubContractorsPricingModel should set isBusy true', () => {
      const action = new CloseoutActions.UpdateSubContractorsPricingModel(null);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.isBusy).toBeTruthy();
    });

    it('should update state after adjusting subcontractor', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
      };
      const payload: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 1, total: 10, projectTotal: 100 };
      const action = new CloseoutActions.SubContractorUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.subContractorsPricing.adjustment).toEqual(1);
      expect(result.isBusy).toBeFalsy();
    });

    it('should update state after adjusting final material', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
      };
      const payload: FinalPricingTOMmodel = { tax: 0, overhead: 0, markup: 0, total: 10, projectTotal: 100 };
      const action = new CloseoutActions.MaterialPricingUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.materialPricing.total).toEqual(10);
      expect(result.isBusy).toBeFalsy();
    });

    it('UpdateLaborPricingModel should set isBusy true', () => {
      const action = new CloseoutActions.UpdateLaborPricingModel(null);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.isBusy).toBeTruthy();
    });

    it('should update state after adjusting final labor', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
      };
      const payload: FinalPricingTOMmodel = { tax: 0, overhead: 0, markup: 0, total: 10, projectTotal: 100 };
      const action = new CloseoutActions.LaborPricingUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.laborPricing.total).toEqual(10);
      expect(result.isBusy).toBeFalsy();
    });

    it('UpdateTotals should set isBusy true', () => {
      const action = new CloseoutActions.UpdateTotals(null);
      const result: CloseoutState = closeoutReducer(initialCloseoutState, action);
      expect(result.isBusy).toBeTruthy();
    });

    it('should update state after adjusting final totals', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
      };
      const payload: FinalPricingTOMmodel = { tax: 0, overhead: 0, markup: 0, total: 10, projectTotal: 100 };
      const action = new CloseoutActions.FinalPricingTotalsUpdated(payload);
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing.footerProjectTotal).toEqual(100);
      expect(result.isBusy).toBeFalsy();
    });

    it('should update state after performing a reset of final pricing data', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
        finalTotalsUpdated: true,
      };
      const action = new CloseoutActions.ResetFinalPricing();
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.finalPricing).toBeNull();
      expect(result.finalTotalsUpdated).toEqual(false);
    });

    it('should update the labor and price information with the specified values', () => {
      const action = CloseoutActions.loadTotalLaborAndTotalPriceFromLineItemSuccess({
        totalPrice: 10,
        totalLabor: 12,
      });
      const updatedState: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(updatedState.lineItemTotalLaborAndPrice.totalLabor).toEqual(12);
      expect(updatedState.lineItemTotalLaborAndPrice.totalPrice).toEqual(10);
    });

    it('should update the breakdowns information with the specified values', () => {
      const action = new CloseoutActions.LoadLaborDetailFromLineItemSuccess({
        drawingBreakdowns: [{ name: 'drawings', summaryLaborHours: 1.66 }],
        wbsBreakdowns: [{ name: 'wbs', summaryLaborHours: 1.66 }],
      });
      const updatedState: CloseoutState = closeoutReducer(initialCloseoutState, action);

      expect(updatedState.lineItemBreakdowns).toEqual({
        drawingBreakdowns: [{ name: 'drawings', summaryLaborHours: 1.66 }],
        wbsBreakdowns: [{ name: 'wbs', summaryLaborHours: 1.66 }],
      });
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = closeoutReducer(initialCloseoutState, action);
      expect(result).toBe(initialCloseoutState);
    });
  });

  describe('LineItem actions', () => {
    it('loadBreakdownUsingLineItemSuccess should set breakdown data and breakdownLoaded=true', () => {
      const mockState = { ...initialCloseoutState, breakdown: null, breakdownLoaded: false };
      const breakdown = createBreakdown('BreakdownId');
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.loadBreakdownUsingLineItemSuccess({ data: breakdown })
      );

      expect(updatedState.breakdown).toEqual(breakdown);
      expect(updatedState.breakdownLoaded).toBeTruthy();
    });

    it('loadFinalPricingUsingLineItemFailure should set finalPricingLoaded=false', () => {
      const mockState = { ...initialCloseoutState, finalPricingLoaded: true };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.loadFinalPricingUsingLineItemFailure({ error: 'error' })
      );

      expect(updatedState.finalPricingLoaded).toBeFalsy();
    });

    it('loadFinalPricingUsingLineItem should set finalPricingLoaded to false', () => {
      const mockState = { ...initialCloseoutState, finalPricingLoaded: true };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.loadFinalPricingUsingLineItem({ estimateId: 'id', lineItemPayload: null })
      );

      expect(updatedState.finalPricingLoaded).toBeFalsy();
    });

    it('createBreakdownPayloadModelUsingLineItemSuccess should set breakdown data and breakdownLoaded=true', () => {
      const mockState = { ...initialCloseoutState, breakdown: null, breakdownLoaded: false };
      const breakdown = createBreakdown('BreakdownId');
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.createBreakdownPayloadModelUsingLineItemSuccess({ data: breakdown })
      );

      expect(updatedState.breakdown).toEqual(breakdown);
      expect(updatedState.breakdownLoaded).toBeTruthy();
    });

    it('createBreakdownPayloadModelUsingLineItemFailure should set breakdownLoaded=false', () => {
      const mockState = { ...initialCloseoutState, breakdownLoaded: true };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.createBreakdownPayloadModelUsingLineItemFailure({ error: 'error' })
      );

      expect(updatedState.breakdown).toBeFalsy();
    });

    it('createEquipmentPayloadModelUsingLineItemSuccess should set equipment data and equipmentLoaded=true', () => {
      const mockState = { ...initialCloseoutState, equipment: null, equipmentLoaded: false };
      const data = createEquipment('Id');
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.createEquipmentPayloadModelUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.equipment).toEqual(data);
      expect(updatedState.equipmentLoaded).toBeTruthy();
    });

    it('createEquipmentPayloadModelUsingLineItemFailure should set equipmentLoaded=false', () => {
      const mockState = { ...initialCloseoutState, equipmentLoaded: true };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.createEquipmentPayloadModelUsingLineItemFailure({ error: 'error' })
      );

      expect(updatedState.equipmentLoaded).toBeFalsy();
    });

    it('createGeneralExpensePayloadModelUsingLineItemSuccess should set generalExpense data and generalExpense=true', () => {
      const mockState = { ...initialCloseoutState, generalExpense: null, generalExpenseLoaded: false };
      const data = createGeneralExpense('Id');
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.createGeneralExpensePayloadModelUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.generalExpense).toEqual(data);
      expect(updatedState.generalExpenseLoaded).toBeTruthy();
    });

    it('createSubPayloadModelUsingLineItemSuccess should set sub data, subSaving=false and subLoaded=true', () => {
      const mockState = { ...initialCloseoutState, sub: null, subSaving: true, subLoaded: false };
      const data = createSub('Id');
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.createSubPayloadModelUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.sub).toEqual(data);
      expect(updatedState.subSaving).toBeFalsy();
      expect(updatedState.subLoaded).toBeTruthy();
    });

    it('createSubPayloadModelUsingLineItemFailure should set subSaving=false and subLoaded=false', () => {
      const mockState = { ...initialCloseoutState, sub: null, subSaving: true, subLoaded: true };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.createSubPayloadModelUsingLineItemFailure({ error: 'error' })
      );

      expect(updatedState.subSaving).toBeFalsy();
      expect(updatedState.subLoaded).toBeFalsy();
    });

    it('createLaborPayloadModelUsingLineItemSuccess should set labor data and laborLoaded=true', () => {
      const mockState = { ...initialCloseoutState, labor: null, laborLoaded: false };
      const data = createLabor('Id');
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.createLaborPayloadModelUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.labor).toEqual(data);
      expect(updatedState.laborLoaded).toBeTruthy();
    });

    it('createLaborPayloadModelUsingLineItemFailure should set laborLoaded=false', () => {
      const mockState = { ...initialCloseoutState, laborLoaded: true };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.createLaborPayloadModelUsingLineItemFailure({ error: 'error' })
      );

      expect(updatedState.laborLoaded).toBeFalsy();
    });

    it('updateMaterialPricingModelUsingLineItem should set isBusy=true', () => {
      const mockState = { ...initialCloseoutState, isBusy: false };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateMaterialPricingModelUsingLineItem({ data: null })
      );

      expect(updatedState.isBusy).toBeTruthy();
    });

    it('updateMaterialPricingModelUsingLineItemSuccess should set finalPricing data, finalPricing.materialPricing data, and finalMaterialUpdated=true and isBusy=false', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
        materialPricing: {} as MaterialPricingModel,
        finalMaterialUpdated: false,
        isBusy: true,
      };
      const data: FinalPricingTOMmodel = { tax: 10, overhead: 10, markup: 10, total: 100, projectTotal: 100 };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateMaterialPricingModelUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.finalPricing.footerProjectTotal).toEqual(100);
      expect(updatedState.finalPricing.materialPricing.tax).toEqual(10);
      expect(updatedState.finalPricing.materialPricing.overhead).toEqual(10);
      expect(updatedState.finalPricing.materialPricing.markup).toEqual(10);
      expect(updatedState.finalPricing.materialPricing.total).toEqual(100);
      expect(updatedState.finalMaterialUpdated).toBeTruthy();
      expect(updatedState.isBusy).toBeFalsy();
    });

    it('createFinalPricingPayloadModelUsingLineItemFailure should set finalPricingLoaded=false and isBusy=false', () => {
      const mockState = { ...initialCloseoutState, finalPricingLoaded: true, isBusy: true };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.createFinalPricingPayloadModelUsingLineItemFailure({ error: 'error' })
      );

      expect(updatedState.finalPricingLoaded).toBeFalsy();
      expect(updatedState.isBusy).toBeFalsy();
    });

    it('updateLaborPricingModelUsingLineItem should set isBusy=true', () => {
      const mockState = { ...initialCloseoutState, isBusy: false };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateLaborPricingModelUsingLineItem({ data: null })
      );

      expect(updatedState.isBusy).toBeTruthy();
    });

    it('updateLaborPricingModelUsingLineItemSuccess should set finalPricing data, finalPricing.laborPricing data, and finalLaborUpdated=true and isBusy=false', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
        laborPricing: {} as LaborPricingModel,
        finalLaborUpdated: false,
        isBusy: true,
      };
      const data: FinalPricingTOMmodel = { tax: 10, overhead: 10, markup: 10, total: 100, projectTotal: 100 };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateLaborPricingModelUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.finalPricing.footerProjectTotal).toEqual(100);
      expect(updatedState.finalPricing.laborPricing.tax).toEqual(10);
      expect(updatedState.finalPricing.laborPricing.overhead).toEqual(10);
      expect(updatedState.finalPricing.laborPricing.markup).toEqual(10);
      expect(updatedState.finalPricing.laborPricing.total).toEqual(100);
      expect(updatedState.finalLaborUpdated).toBeTruthy();
      expect(updatedState.isBusy).toBeFalsy();
    });

    it('updateRentalEquipmentPricingModelUsingLineItem should set rentalEquipmentAdjusted=false and isBusy=true', () => {
      const mockState = { ...initialCloseoutState, rentalEquipmentAdjusted: true, isBusy: false };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateRentalEquipmentPricingModelUsingLineItem({ data: null })
      );

      expect(updatedState.rentalEquipmentAdjusted).toBeFalsy();
      expect(updatedState.isBusy).toBeTruthy();
    });

    it('updateQuotesPricingModelUsingLineItem should set quotesAdjusted=false and isBusy=true', () => {
      const mockState = { ...initialCloseoutState, quotesAdjusted: true, isBusy: false };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateQuotesPricingModelUsingLineItem({ data: null })
      );

      expect(updatedState.quotesAdjusted).toBeFalsy();
      expect(updatedState.isBusy).toBeTruthy();
    });

    it('updateRentalEquipmentPricingModelUsingLineItemSuccess should set finalPricing data, finalPricing.rentalEquipmentPricing data, and rentalEquipmentAdjusted=true and isBusy=false', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
        rentalEquipmentPricing: {} as RentalEquipmentPricingModel,
        rentalEquipmentAdjusted: false,
        isBusy: true,
      };
      const data: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 10, total: 12, projectTotal: 100 };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateRentalEquipmentPricingModelUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.finalPricing.footerProjectTotal).toEqual(100);
      expect(updatedState.finalPricing.rentalEquipmentPricing.adjustment).toEqual(1);
      expect(updatedState.finalPricing.rentalEquipmentPricing.subtotal).toEqual(10);
      expect(updatedState.finalPricing.rentalEquipmentPricing.total).toEqual(12);
      expect(updatedState.rentalEquipmentAdjusted).toBeTruthy();
      expect(updatedState.isBusy).toBeFalsy();
    });

    it('updateQuotesPricingModelUsingLineItemSuccess should set finalPricing data, finalPricing.quotesPricing data, and quotesAdjusted=true and isBusy=false', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
        quotesPricing: {} as QuotesPricingModel,
        quotesAdjusted: false,
        isBusy: true,
      };
      const data: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 10, total: 12, projectTotal: 100 };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateQuotesPricingModelUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.finalPricing.footerProjectTotal).toEqual(100);
      expect(updatedState.finalPricing.quotesPricing.adjustment).toEqual(1);
      expect(updatedState.finalPricing.quotesPricing.subtotal).toEqual(10);
      expect(updatedState.finalPricing.quotesPricing.total).toEqual(12);
      expect(updatedState.quotesAdjusted).toBeTruthy();
      expect(updatedState.isBusy).toBeFalsy();
    });

    it('updateGeneralExpensePricingModelUsingLineItem should set isBusy=true', () => {
      const mockState = { ...initialCloseoutState, isBusy: false };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateGeneralExpensePricingModelUsingLineItem({ data: null })
      );

      expect(updatedState.isBusy).toBeTruthy();
    });

    it('updateGeneralExpensePricingModelUsingLineItemSuccess should set finalPricing data, finalPricing.generalExpensePricing data, and generalExpenseAdjusted=true and isBusy=false', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
        generalExpensePricing: {} as GeneralExpensePricingModel,
        generalExpenseAdjusted: false,
        isBusy: true,
      };
      const data: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 10, total: 12, projectTotal: 100 };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateGeneralExpensePricingModelUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.finalPricing.footerProjectTotal).toEqual(100);
      expect(updatedState.finalPricing.generalExpensePricing.adjustment).toEqual(1);
      expect(updatedState.finalPricing.generalExpensePricing.subtotal).toEqual(10);
      expect(updatedState.finalPricing.generalExpensePricing.total).toEqual(12);
      expect(updatedState.generalExpenseAdjusted).toBeTruthy();
      expect(updatedState.isBusy).toBeFalsy();
    });

    it('updateSubContractorsPricingModelUsingLineItem should set isBusy=true', () => {
      const mockState = { ...initialCloseoutState, isBusy: false };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateSubContractorsPricingModelUsingLineItem({ data: null })
      );

      expect(updatedState.isBusy).toBeTruthy();
    });

    it('updateSubContractorsPricingModelUsingLineItemSuccess should set finalPricing data, finalPricing.subContractorsPricing data, and subcontractorAdjusted=true and isBusy=false', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
        subContractorsPricing: {} as SubContractorsPricingModel,
        subcontractorAdjusted: false,
        isBusy: true,
      };
      const data: FinalPricingAdjustmentResponse = { adjustment: 1, subtotal: 10, total: 12, projectTotal: 100 };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateSubContractorsPricingModelUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.finalPricing.footerProjectTotal).toEqual(100);
      expect(updatedState.finalPricing.subContractorsPricing.adjustment).toEqual(1);
      expect(updatedState.finalPricing.subContractorsPricing.subtotal).toEqual(10);
      expect(updatedState.finalPricing.subContractorsPricing.total).toEqual(12);
      expect(updatedState.subcontractorAdjusted).toBeTruthy();
      expect(updatedState.isBusy).toBeFalsy();
    });

    it('updateTotalsUsingLineItem should set isBusy=true', () => {
      const mockState = { ...initialCloseoutState, isBusy: false };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateTotalsUsingLineItem({ data: null })
      );

      expect(updatedState.isBusy).toBeTruthy();
    });

    it('updateTotalsUsingLineItemSuccess should set finalPricing data, finalTotalsUpdated=true and isBusy=false', () => {
      const mockState = {
        ...initialCloseoutState,
        finalPricing: {} as FinalPricingPayloadModel,
        finalTotalsUpdated: false,
        isBusy: true,
      };
      const data: FinalPricingTOMmodel = { tax: 1, overhead: 10, markup: 12, total: 120, projectTotal: 150 };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.updateTotalsUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.finalPricing.footerProjectTotal).toEqual(150);
      expect(updatedState.finalPricing.footerTax).toEqual(1);
      expect(updatedState.finalPricing.footerMarkup).toEqual(12);
      expect(updatedState.finalPricing.footerOverhead).toEqual(10);
      expect(updatedState.finalTotalsUpdated).toBeTruthy();
      expect(updatedState.isBusy).toBeFalsy();
    });

    it('startLaborUsingLineItemSuccess should set labor.directStarted=true on LaborSection.Direct ', () => {
      const mockState = {
        ...initialCloseoutState,
        labor: {} as LaborPayloadModel,
      };
      const data = LaborSection.Direct;
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.startLaborUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.labor.directStarted).toBeTruthy();
    });

    it('startLaborUsingLineItemSuccess should set labor.breakdownStarted=true on LaborSection.Breakdown', () => {
      const mockState = {
        ...initialCloseoutState,
        labor: {} as LaborPayloadModel,
      };
      const data = LaborSection.Breakdown;
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.startLaborUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.labor.breakdownStarted).toBeTruthy();
    });

    it('startLaborUsingLineItemSuccess should set labor.indirectStarted=true on LaborSection.Indirect', () => {
      const mockState = {
        ...initialCloseoutState,
        labor: {} as LaborPayloadModel,
      };
      const data = LaborSection.Indirect;
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.startLaborUsingLineItemSuccess({ data: data })
      );

      expect(updatedState.labor.indirectStarted).toBeTruthy();
    });

    it('startLaborUsingLineItemFailure should set labor=null', () => {
      const mockState = {
        ...initialCloseoutState,
        labor: {} as LaborPayloadModel,
      };
      const updatedState: CloseoutState = closeoutReducer(
        mockState,
        CloseoutActions.startLaborUsingLineItemFailure({ error: 'error' })
      );

      expect(updatedState.labor).toBeNull();
    });
  });

  describe('Cost Allocation', () => {
    it('costAllocationLoaded should set costAllocations in state', () => {
      const costAllocations = [
        {
          id: 'ca-1',
          estimateId: 'est-1',
          description: 'Labor',
          costGroupName: 'Labor',
          costGroupId: 'cg-1',
          costItemId: 'ci-1',
          cost: 100,
          wbsCostAllocations: [],
        },
        {
          id: 'ca-2',
          estimateId: 'est-1',
          description: 'Material',
          costGroupName: 'Material',
          costGroupId: 'cg-2',
          costItemId: 'ci-2',
          cost: 200,
          wbsCostAllocations: [],
        },
      ];
      const updatedState: CloseoutState = closeoutReducer(
        initialCloseoutState,
        CloseoutActions.costAllocationLoaded({ payload: costAllocations as any })
      );

      expect(updatedState.costAllocations).toEqual(costAllocations);
      expect(updatedState.costAllocations.length).toEqual(2);
    });

    it('costAllocationLoadError should reset costAllocations to empty array', () => {
      const stateWithAllocations = {
        ...initialCloseoutState,
        costAllocations: [{ id: 'ca-1' }] as any,
      };
      const updatedState: CloseoutState = closeoutReducer(
        stateWithAllocations,
        CloseoutActions.costAllocationLoadError({ error: 'load error' })
      );

      expect(updatedState.costAllocations).toEqual([]);
    });

    it('updateCostAllocationSuccess should update existing allocations by id', () => {
      const stateWithAllocations = {
        ...initialCloseoutState,
        costAllocations: [
          { id: 'ca-1', estimateId: 'est-1', cost: 100, wbsCostAllocations: [] },
          { id: 'ca-2', estimateId: 'est-1', cost: 200, wbsCostAllocations: [] },
        ] as any,
      };
      const updatedAllocation = {
        id: 'ca-1',
        estimateId: 'est-1',
        cost: 999,
        wbsCostAllocations: [{ wbsId: 'wbs-1', allocation: 50 }],
      };

      const updatedState: CloseoutState = closeoutReducer(
        stateWithAllocations,
        CloseoutActions.updateCostAllocationSuccess({ payload: [updatedAllocation] as any })
      );

      expect(updatedState.costAllocations.length).toEqual(2);
      expect(updatedState.costAllocations.find((a: any) => a.id === 'ca-1').cost).toEqual(999);
      expect(updatedState.costAllocations.find((a: any) => a.id === 'ca-2').cost).toEqual(200);
    });

    it('updateCostAllocationSuccess should add new allocations not present in current state', () => {
      const stateWithAllocations = {
        ...initialCloseoutState,
        costAllocations: [
          { id: 'ca-1', estimateId: 'est-1', cost: 100, wbsCostAllocations: [] },
        ] as any,
      };
      const newAllocation = { id: 'ca-2', estimateId: 'est-1', cost: 500, wbsCostAllocations: [] };

      const updatedState: CloseoutState = closeoutReducer(
        stateWithAllocations,
        CloseoutActions.updateCostAllocationSuccess({ payload: [newAllocation] as any })
      );

      expect(updatedState.costAllocations.length).toEqual(2);
      expect(updatedState.costAllocations.find((a: any) => a.id === 'ca-2').cost).toEqual(500);
    });

    it('updateCostAllocationSuccess should leave unaffected allocations unchanged', () => {
      const stateWithAllocations = {
        ...initialCloseoutState,
        costAllocations: [
          { id: 'ca-1', estimateId: 'est-1', cost: 100, wbsCostAllocations: [] },
          { id: 'ca-2', estimateId: 'est-1', cost: 200, wbsCostAllocations: [] },
        ] as any,
      };

      const updatedState: CloseoutState = closeoutReducer(
        stateWithAllocations,
        CloseoutActions.updateCostAllocationSuccess({ payload: [] as any })
      );

      expect(updatedState.costAllocations.length).toEqual(2);
      expect(updatedState.costAllocations).toEqual(stateWithAllocations.costAllocations);
    });
  });

  it('deleteWbsCostAllocationSuccess should process all allocations when costAllocationIdsAffected is empty', () => {
      const ca1Wbs: WbsCostAllocation[] = [
        { tagId: 't1', tagName: 'T1', categoryId: 'cat1', allocatedPercentage: 100, allocatedCost: 50 },
      ];

      const ca2Wbs: WbsCostAllocation[] = [
        { tagId: 't1', tagName: 'T1', categoryId: 'cat1', allocatedPercentage: 50, allocatedCost: 25 },
        { tagId: 't3', tagName: 'T3', categoryId: 'cat1', allocatedPercentage: 50, allocatedCost: 25 },
      ];

      const stateWithAllocations = {
        ...initialCloseoutState,
        costAllocations: [
          {
            id: 'ca-1',
            estimateId: 'est-1',
            description: 'Labor',
            costGroupName: 'Labor',
            costGroupId: 'cg-1',
            costItemId: 'ci-1',
            cost: 100,
            wbsCostAllocations: ca1Wbs,
          } as CostAllocation,
          {
            id: 'ca-2',
            estimateId: 'est-1',
            description: 'Material',
            costGroupName: 'Material',
            costGroupId: 'cg-2',
            costItemId: 'ci-2',
            cost: 200,
            wbsCostAllocations: ca2Wbs,
          } as CostAllocation,
        ],
      } as any;

      const updatedState: CloseoutState = closeoutReducer(
        stateWithAllocations,
        CloseoutActions.deleteWbsCostAllocationSuccess({
          costAllocationIdsAffected: [],
          wbsCostAllocationTagIdsDeleted: ['t1'],
        })
      );

      // ca-1 should have t1 removed (all entries deleted)
      expect(updatedState.costAllocations.find((c) => c.id === 'ca-1').wbsCostAllocations).toEqual([]);

      // ca-2 should have t1 removed but t3 should remain
      expect(updatedState.costAllocations.find((c) => c.id === 'ca-2').wbsCostAllocations).toEqual([
        { tagId: 't3', tagName: 'T3', categoryId: 'cat1', allocatedPercentage: 50, allocatedCost: 25 },
      ]);
    });

    it('deleteWbsCostAllocationSuccess should return original allocation when no wbs entries match deletion criteria', () => {
      const ca1Wbs: WbsCostAllocation[] = [
        { tagId: 't1', tagName: 'T1', categoryId: 'cat1', allocatedPercentage: 50, allocatedCost: 10 },
        { tagId: 't2', tagName: 'T2', categoryId: 'cat1', allocatedPercentage: 50, allocatedCost: 20 },
      ];

      const stateWithAllocations = {
        ...initialCloseoutState,
        costAllocations: [
          {
            id: 'ca-1',
            estimateId: 'est-1',
            description: 'Labor',
            costGroupName: 'Labor',
            costGroupId: 'cg-1',
            costItemId: 'ci-1',
            cost: 100,
            wbsCostAllocations: ca1Wbs,
          } as CostAllocation,
        ],
      } as any;

      const originalAllocation = stateWithAllocations.costAllocations[0];

      const updatedState: CloseoutState = closeoutReducer(
        stateWithAllocations,
        CloseoutActions.deleteWbsCostAllocationSuccess({
          costAllocationIdsAffected: ['ca-1'],
          wbsCostAllocationTagIdsDeleted: ['t99'], // Non-existent tag
        })
      );

      // Should return the exact same object reference (not a copy)
      expect(updatedState.costAllocations[0]).toBe(originalAllocation);
      expect(updatedState.costAllocations[0].wbsCostAllocations).toEqual(ca1Wbs);
    });

    it('deleteWbsCostAllocationSuccess should create new allocation object when wbs entries are filtered (lines 459-462)', () => {
      const ca1Wbs: WbsCostAllocation[] = [
        { tagId: 't1', tagName: 'T1', categoryId: 'cat1', allocatedPercentage: 25, allocatedCost: 10 },
        { tagId: 't2', tagName: 'T2', categoryId: 'cat1', allocatedPercentage: 25, allocatedCost: 20 },
        { tagId: 't3', tagName: 'T3', categoryId: 'cat1', allocatedPercentage: 25, allocatedCost: 30 },
        { tagId: 't4', tagName: 'T4', categoryId: 'cat1', allocatedPercentage: 25, allocatedCost: 40 },
      ];

      const stateWithAllocations = {
        ...initialCloseoutState,
        costAllocations: [
          {
            id: 'ca-1',
            estimateId: 'est-1',
            description: 'Labor',
            costGroupName: 'Labor',
            costGroupId: 'cg-1',
            costItemId: 'ci-1',
            cost: 100,
            wbsCostAllocations: ca1Wbs,
          } as CostAllocation,
        ],
      } as any;

      const originalAllocation = stateWithAllocations.costAllocations[0];

      const updatedState: CloseoutState = closeoutReducer(
        stateWithAllocations,
        CloseoutActions.deleteWbsCostAllocationSuccess({
          costAllocationIdsAffected: ['ca-1'],
          wbsCostAllocationTagIdsDeleted: ['t2', 't4'],
        })
      );

      const updatedAllocation = updatedState.costAllocations[0];

      // Should create a new object (not the same reference)
      expect(updatedAllocation).not.toBe(originalAllocation);

      // Should preserve other properties
      expect(updatedAllocation.id).toEqual('ca-1');
      expect(updatedAllocation.description).toEqual('Labor');
      expect(updatedAllocation.cost).toEqual(100);

      // Should have filtered wbsCostAllocations
      expect(updatedAllocation.wbsCostAllocations).toEqual([
        { tagId: 't1', tagName: 'T1', categoryId: 'cat1', allocatedPercentage: 25, allocatedCost: 10 },
        { tagId: 't3', tagName: 'T3', categoryId: 'cat1', allocatedPercentage: 25, allocatedCost: 30 },
      ]);
    });

    it('deleteWbsCostAllocationSuccess should handle deletion of all wbs entries', () => {
      const ca1Wbs: WbsCostAllocation[] = [
        { tagId: 't1', tagName: 'T1', categoryId: 'cat1', allocatedPercentage: 50, allocatedCost: 10 },
        { tagId: 't2', tagName: 'T2', categoryId: 'cat1', allocatedPercentage: 50, allocatedCost: 20 },
      ];

      const stateWithAllocations = {
        ...initialCloseoutState,
        costAllocations: [
          {
            id: 'ca-1',
            estimateId: 'est-1',
            description: 'Labor',
            costGroupName: 'Labor',
            costGroupId: 'cg-1',
            costItemId: 'ci-1',
            cost: 100,
            wbsCostAllocations: ca1Wbs,
          } as CostAllocation,
        ],
      } as any;

      const updatedState: CloseoutState = closeoutReducer(
        stateWithAllocations,
        CloseoutActions.deleteWbsCostAllocationSuccess({
          costAllocationIdsAffected: ['ca-1'],
          wbsCostAllocationTagIdsDeleted: ['t1', 't2'],
        })
      );

      // Should have empty wbsCostAllocations array
      expect(updatedState.costAllocations[0].wbsCostAllocations).toEqual([]);
      expect(updatedState.costAllocations[0].wbsCostAllocations.length).toBe(0);
    });

    it('deleteWbsCostAllocationSuccess should handle allocation with empty wbsCostAllocations', () => {
      const stateWithAllocations = {
        ...initialCloseoutState,
        costAllocations: [
          {
            id: 'ca-1',
            estimateId: 'est-1',
            description: 'Labor',
            costGroupName: 'Labor',
            costGroupId: 'cg-1',
            costItemId: 'ci-1',
            cost: 100,
            wbsCostAllocations: [],
          } as CostAllocation,
        ],
      } as any;

      const originalAllocation = stateWithAllocations.costAllocations[0];

      const updatedState: CloseoutState = closeoutReducer(
        stateWithAllocations,
        CloseoutActions.deleteWbsCostAllocationSuccess({
          costAllocationIdsAffected: ['ca-1'],
          wbsCostAllocationTagIdsDeleted: ['t1'],
        })
      );

      // Should return the original object since nothing changed
      expect(updatedState.costAllocations[0]).toBe(originalAllocation);
      expect(updatedState.costAllocations[0].wbsCostAllocations).toEqual([]);
    });

    it('deleteWbsCostAllocationSuccess should handle multiple allocations with mixed filtering', () => {
      const ca1Wbs: WbsCostAllocation[] = [
        { tagId: 't1', tagName: 'T1', categoryId: 'cat1', allocatedPercentage: 100, allocatedCost: 50 },
      ];

      const ca2Wbs: WbsCostAllocation[] = [
        { tagId: 't2', tagName: 'T2', categoryId: 'cat1', allocatedPercentage: 100, allocatedCost: 75 },
      ];

      const ca3Wbs: WbsCostAllocation[] = [
        { tagId: 't1', tagName: 'T1', categoryId: 'cat1', allocatedPercentage: 50, allocatedCost: 25 },
        { tagId: 't3', tagName: 'T3', categoryId: 'cat1', allocatedPercentage: 50, allocatedCost: 25 },
      ];

      const stateWithAllocations = {
        ...initialCloseoutState,
        costAllocations: [
          {
            id: 'ca-1',
            estimateId: 'est-1',
            description: 'Labor',
            costGroupName: 'Labor',
            costGroupId: 'cg-1',
            costItemId: 'ci-1',
            cost: 100,
            wbsCostAllocations: ca1Wbs,
          } as CostAllocation,
          {
            id: 'ca-2',
            estimateId: 'est-1',
            description: 'Material',
            costGroupName: 'Material',
            costGroupId: 'cg-2',
            costItemId: 'ci-2',
            cost: 200,
            wbsCostAllocations: ca2Wbs,
          } as CostAllocation,
          {
            id: 'ca-3',
            estimateId: 'est-1',
            description: 'Equipment',
            costGroupName: 'Equipment',
            costGroupId: 'cg-3',
            costItemId: 'ci-3',
            cost: 300,
            wbsCostAllocations: ca3Wbs,
          } as CostAllocation,
        ],
      } as any;

      const updatedState: CloseoutState = closeoutReducer(
        stateWithAllocations,
        CloseoutActions.deleteWbsCostAllocationSuccess({
          costAllocationIdsAffected: ['ca-1', 'ca-3'],
          wbsCostAllocationTagIdsDeleted: ['t1'],
        })
      );

      // ca-1 should have all entries deleted
      expect(updatedState.costAllocations.find((c) => c.id === 'ca-1').wbsCostAllocations).toEqual([]);

      // ca-2 should be unchanged (not in affected list)
      expect(updatedState.costAllocations.find((c) => c.id === 'ca-2').wbsCostAllocations).toEqual(ca2Wbs);

      // ca-3 should have t1 removed but t3 remains
      expect(updatedState.costAllocations.find((c) => c.id === 'ca-3').wbsCostAllocations).toEqual([
        { tagId: 't3', tagName: 'T3', categoryId: 'cat1', allocatedPercentage: 50, allocatedCost: 25 },
      ]);
    });
  });

  describe('quotationReport actions', () => {
    it('initialCloseoutState should have quotationReport with closeoutFinalPricingTotal null', () => {
      expect(initialCloseoutState.quotationReport).toEqual({ closeoutFinalPricingTotal: null });
    });

    it('PrepareQuotationReport should capture footerProjectTotal from finalPricing', () => {
      const mockState: CloseoutState = {
        ...initialCloseoutState,
        finalPricing: { footerProjectTotal: 4500 } as FinalPricingPayloadModel,
      };
      const action = new CloseoutActions.PrepareQuotationReport();
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.quotationReport.closeoutFinalPricingTotal).toEqual(4500);
    });

    it('PrepareQuotationReport should set closeoutFinalPricingTotal to null when finalPricing is null', () => {
      const mockState: CloseoutState = { ...initialCloseoutState, finalPricing: null };
      const action = new CloseoutActions.PrepareQuotationReport();
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.quotationReport.closeoutFinalPricingTotal).toBeNull();
    });

    it('ResetQuotationReport should set closeoutFinalPricingTotal to null', () => {
      const mockState: CloseoutState = {
        ...initialCloseoutState,
        quotationReport: { closeoutFinalPricingTotal: 9999 },
      };
      const action = new CloseoutActions.ResetQuotationReport();
      const result: CloseoutState = closeoutReducer(mockState, action);
      expect(result.quotationReport.closeoutFinalPricingTotal).toBeNull();
    });
  });
});
