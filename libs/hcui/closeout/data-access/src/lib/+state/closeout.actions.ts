import { Action, createAction, props } from '@ngrx/store';
import { LaborSection } from './closeout.reducer';
import {
  AllLaborPayloadModel,
  Breakdown,
  BreakdownPayloadModel,
  BreakdownsPayload,
  ContractPayloadModel,
  EquipmentPayloadModel,
  FinalPricingAdjustmentResponse,
  FinalPricingPayloadModel,
  FinalPricingTOMmodel,
  GeneralExpensePayloadModel,
  GeneralExpensePricingModel,
  GlobalFactors,
  LaborHoursBreakdown,
  LaborPayloadModel,
  LaborPricingModel,
  MaterialPricingModel,
  QuotesPricingModel,
  RentalEquipmentPricingModel,
  SubContractor,
  SubContractorGroup,
  SubContractorsPricingModel,
} from '../models';
import { CostAllocation, DeleteWbsCostAllocationRequest, UpdateWbsCostAllocation } from '@hcworkspace/hcui/closeout/model';

export enum CloseoutActionTypes {
  ApiErrorCloseout = 'API Error Closeout',
  LoadLabor = '[Closeout] Load Labor',
  LaborLoaded = '[Closeout] All Labor Loaded',
  LaborLoadError = '[Closeout] All Labor Load Error',
  CreateLaborPayloadModel = '[Closeout] Save Labor',
  CreateLaborPayloadModelSaved = '[Closeout] Labor Saved',
  CreateLaborPayloadModelSaveError = '[Closeout] Labor Save Error',
  LoadEquipment = '[Closeout] Load Equipment',
  UnloadEquipment = '[Closeout] Unload Equipment',
  EquipmentLoaded = '[Closeout] Equipment Loaded',
  EquipmentLoadError = '[Closeout] Equipment Load Error',
  CreateEquipmentPayloadModel = '[Closeout] Save Equipment',
  CreateEquipmentPayloadModelSaved = '[Closeout] Equipment Saved',
  CreateEquipmentPayloadModelSaveError = '[Closeout] Equipment Save Error',
  LoadGeneralExpense = '[Closeout] Load General Expense',
  UnloadGeneralExpense = '[Closeout] Unload General Expense',
  GeneralExpenseLoaded = '[Closeout] General Expense Loaded',
  GeneralExpenseLoadError = '[Closeout] General Expense Load Error',
  CreateGeneralExpensePayloadModel = '[Closeout] Save General Expense',
  CreateGeneralExpensePayloadModelSaveError = '[Closeout] General Expense Save Error',
  CreateGeneralExpensePayloadModelSaved = '[Closeout] General Expense Saved',
  LoadSub = '[Closeout] Load Sub',
  UnloadSubcontractors = '[Closeout] Unload Subcontractors',
  SubLoaded = '[Closeout] All Sub Loaded',
  SubLoadError = '[Closeout] All Sub Load Error',
  CreateSubPayloadModel = '[Closeout] Save Sub',
  CreateSubPayloadModelSaved = '[Closeout] Sub Saved',
  CreateSubPayloadModelSaveError = '[Closeout] Sub Save Error',
  UpdateQuoteSubPayloadModel = '[Closeout] Update Quote',
  UpdateSubPayloadModel = '[Closeout] Update Sub',
  LoadFinalPricing = '[Closeout] Load Final Pricing',
  FinalPricingLoaded = '[Closeout] Final Pricing Loaded',
  FinalPricingLoadError = '[Closeout] Final Pricing Load Error',
  CreateFinalPricingPayloadModel = '[Closeout] Save Final Pricing',
  CreateFinalPricingPayloadModelSaveError = '[Closeout] Final Pricing Save Error',
  CreateFinalPricingPayloadModelSaved = '[Closeout] Final Pricing Saved',
  UpdateMaterialPricingModel = '[Closeout] Update Final Pricing Material',
  UpdateLaborPricingModel = '[Closeout] Update Final Pricing Labor',
  UpdateRentalEquipmentPricingModel = '[Closeout] Update Final Pricing Rental Equipment',
  UpdateGeneralExpensePricingModel = '[Closeout] Update Final Pricing General Expense',
  UpdateSubContractorsPricingModel = '[Closeout] Update Final Pricing Subcontractors',
  LoadBreakdown = '[Closeout] Load Breakdown',
  BreakdownLoaded = '[Closeout] Breakdown Loaded',
  BreakdownLoadError = '[Closeout] Breakdown Load Error',
  CreateBreakdownPayloadModel = '[Closeout] Save Breakdown',
  CreateBreakdownPayloadModelSaved = '[Closeout] Breakdown Saved',
  CreateBreakdownPayloadModelSaveError = '[Closeout] Breakdown Save Error',
  UpdateGlobalFactorsModel = '[Closeout] Update Globla Factors Breakdown',
  UpdateSystemsBreakdownsModel = '[Closeout] Update Systems Breakdown',
  UpdateDrawingsBreakdownsModel = '[Closeout] Update Drawings Breakdown',
  StartLabor = '[Closeout] StartLabor',
  LaborStarted = '[Closeout]  LaborStarted',
  LaborStartedError = '[Closeout] LaborStartedError',
  RentalEquipmentUpdated = '[Closeout] RentalEquipmentUpdated',
  GeneralExpenseUpdated = '[Closeout] GeneralExpenseUpdated',
  SubContractorUpdated = '[Closeout] SubContrctorUpdated',
  MaterialPricingUpdated = '[Closeout]  MaterialPricingUpdated',
  LaborPricingUpdated = '[Closeout] LaborPricingUpdated',
  ResetFinalPricing = '[Closeout] ResetFinalPricing',
  CaptureQuotationSnapshot = '[Closeout] CaptureQuotationSnapshot',
  DiscardQuotationSnapshot = '[Closeout] DiscardQuotationSnapshot',
  UpdateTotals = '[Closeout] UpdateTotals',
  FinalPricingTotalsUpdated = '[Closeout] FinalPricingTotalsUpdated',
  LoadTotalLabor = '[Closeout] LoadTotalLabor',
  TotalLaborLoaded = '[Closeout] TotalLaborLoaded',
  LoadTotalLaborUsingLineItemData = '[Closeout] LoadTotalLabor Using Line Item Data',
  LoadLaborDetailFromLineItem = '[Closeout] Load Labor Detail From Line Item',
  LoadLaborDetailFromLineItemSuccess = '[Closeout] Load Labor Detail From Line Item Success',
  LoadLineItemError = '[Closeout] Load Line Item Error',
  LoadCostAllocation = '[Closeout] Load Cost Allocation',
  CostAllocationLoaded = '[Closeout] Cost Allocation Loaded',
  CostAllocationLoadError = '[Closeout] Cost Allocation Load Error',
}

export class ApiErrorCloseout implements Action {
  readonly type = CloseoutActionTypes.ApiErrorCloseout;
  constructor(public payload: any) {}
}

export class StartLabor implements Action {
  readonly type = CloseoutActionTypes.StartLabor;
  constructor(public payload: LaborSection) {}
}

export class LaborStarted implements Action {
  readonly type = CloseoutActionTypes.LaborStarted;
  constructor(public payload: LaborSection) {}
}

export class LaborStartedError implements Action {
  readonly type = CloseoutActionTypes.LaborStartedError;
  constructor(public payload: any) {}
}

//BEGIN LABOR
export class LoadLabor implements Action {
  readonly type = CloseoutActionTypes.LoadLabor;
}

export class LoadTotalLabor implements Action {
  readonly type = CloseoutActionTypes.LoadTotalLabor;
}

export class LoadTotalLaborUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.LoadTotalLaborUsingLineItemData;
  constructor(public estimateId: string, public payload: BreakdownsPayload) {}
}

export class LaborLoaded implements Action {
  readonly type = CloseoutActionTypes.LaborLoaded;
  constructor(public payload: LaborPayloadModel) {}
}

export class TotalLaborLoaded implements Action {
  readonly type = CloseoutActionTypes.TotalLaborLoaded;
  constructor(public payload: AllLaborPayloadModel) {}
}

export class LaborLoadError implements Action {
  readonly type = CloseoutActionTypes.LaborLoadError;
  constructor(public payload: any) {}
}

export class CreateLaborPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateLaborPayloadModel;
  constructor(public payload: LaborPayloadModel) {}
}

export class CreateLaborPayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateLaborPayloadModelSaveError;
  constructor(public payload: any) {}
}

export class CreateLaborPayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateLaborPayloadModelSaved;
  constructor(public payload: LaborPayloadModel) {}
}
//END LABOR

//BEGIN EQUIPMENT
export class LoadEquipment implements Action {
  readonly type = CloseoutActionTypes.LoadEquipment;
  constructor(public estimateId: string) {}
}

export class UnloadEquipment implements Action {
  readonly type = CloseoutActionTypes.UnloadEquipment;
}

export class EquipmentLoaded implements Action {
  readonly type = CloseoutActionTypes.EquipmentLoaded;
  constructor(public payload: EquipmentPayloadModel) {}
}

export class EquipmentLoadError implements Action {
  readonly type = CloseoutActionTypes.EquipmentLoadError;
  constructor(public payload: any) {}
}

export class CreateEquipmentPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateEquipmentPayloadModel;
  constructor(public payload: EquipmentPayloadModel) {}
}

export class CreateEquipmentPayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateEquipmentPayloadModelSaveError;
  constructor(public payload: any) {}
}

export class CreateEquipmentPayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateEquipmentPayloadModelSaved;
  constructor(public payload: EquipmentPayloadModel) {}
}
//END EQUIPMENT

//BEGIN GENERAL EXPENSE
export class LoadGeneralExpense implements Action {
  readonly type = CloseoutActionTypes.LoadGeneralExpense;
  constructor(public estimateId: string) {}
}

export class UnloadGeneralExpense implements Action {
  readonly type = CloseoutActionTypes.UnloadGeneralExpense;
}

export class GeneralExpenseLoaded implements Action {
  readonly type = CloseoutActionTypes.GeneralExpenseLoaded;
  constructor(public payload: GeneralExpensePayloadModel) {}
}

export class GeneralExpenseLoadError implements Action {
  readonly type = CloseoutActionTypes.GeneralExpenseLoadError;
  constructor(public payload: any) {}
}

export class CreateGeneralExpensePayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateGeneralExpensePayloadModel;
  constructor(public payload: GeneralExpensePayloadModel) {}
}

export class CreateGeneralExpensePayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateGeneralExpensePayloadModelSaveError;
  constructor(public payload: any) {}
}

export class CreateGeneralExpensePayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateGeneralExpensePayloadModelSaved;
  constructor(public payload: GeneralExpensePayloadModel) {}
}
//END GENERAL EXPENSE

//BEGIN SUBCONTRACTORS
export class LoadSub implements Action {
  readonly type = CloseoutActionTypes.LoadSub;
  constructor(public estimateId: string) {}
}

export class UnloadSubcontractors implements Action {
  readonly type = CloseoutActionTypes.UnloadSubcontractors;
}

export class SubLoaded implements Action {
  readonly type = CloseoutActionTypes.SubLoaded;
  constructor(public payload: ContractPayloadModel) {}
}

export class SubLoadError implements Action {
  readonly type = CloseoutActionTypes.SubLoadError;
  constructor(public payload: any) {}
}

export class CreateSubPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateSubPayloadModel;
  constructor(public payload: ContractPayloadModel) {}
}

export class UpdateSubPayloadModel implements Action {
  readonly type = CloseoutActionTypes.UpdateSubPayloadModel;
  constructor(public payload: SubContractorGroup) {}
}

export class UpdateQuoteSubPayloadModel implements Action {
  readonly type = CloseoutActionTypes.UpdateQuoteSubPayloadModel;
  constructor(public payload: SubContractor) {}
}

export class CreateSubPayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateSubPayloadModelSaveError;
  constructor(public payload: any) {}
}

export class CreateSubPayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateSubPayloadModelSaved;
  constructor(public payload: ContractPayloadModel) {}
}
//END SUBCONTRACTORS

//BEGIN FINAL PRICING
export class LoadFinalPricing implements Action {
  readonly type = CloseoutActionTypes.LoadFinalPricing;
}

export const loadFinalPricingUsingLineItem = createAction(
  '[Closeout] Load Final Pricing Using Line Item',
  props<{ estimateId: string; lineItemPayload: BreakdownsPayload }>()
);

export class FinalPricingLoaded implements Action {
  readonly type = CloseoutActionTypes.FinalPricingLoaded;
  constructor(public payload: FinalPricingPayloadModel) {}
}

export class FinalPricingLoadError implements Action {
  readonly type = CloseoutActionTypes.FinalPricingLoadError;
  constructor(public payload: any) {}
}

export class CreateFinalPricingPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateFinalPricingPayloadModel;
  constructor(public payload: FinalPricingPayloadModel) {}
}

export class CreateFinalPricingPayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateFinalPricingPayloadModelSaveError;
  constructor(public payload: any) {}
}

export class CreateFinalPricingPayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateFinalPricingPayloadModelSaved;
  constructor(public payload: FinalPricingPayloadModel) {}
}

export class RentalEquipmentUpdated implements Action {
  readonly type = CloseoutActionTypes.RentalEquipmentUpdated;
  constructor(public payload: FinalPricingAdjustmentResponse) {}
}

export class GeneralExpenseUpdated implements Action {
  readonly type = CloseoutActionTypes.GeneralExpenseUpdated;
  constructor(public payload: FinalPricingAdjustmentResponse) {}
}

export class SubContractorUpdated implements Action {
  readonly type = CloseoutActionTypes.SubContractorUpdated;
  constructor(public payload: FinalPricingAdjustmentResponse) {}
}

export class UpdateMaterialPricingModel implements Action {
  readonly type = CloseoutActionTypes.UpdateMaterialPricingModel;
  constructor(public payload: MaterialPricingModel) {}
}

export class ResetFinalPricing implements Action {
  readonly type = CloseoutActionTypes.ResetFinalPricing;
}

export class CaptureQuotationSnapshot implements Action {
  readonly type = CloseoutActionTypes.CaptureQuotationSnapshot;
}

export class DiscardQuotationSnapshot implements Action {
  readonly type = CloseoutActionTypes.DiscardQuotationSnapshot;
}

export class UpdateTotals implements Action {
  readonly type = CloseoutActionTypes.UpdateTotals;
  constructor(public payload: FinalPricingPayloadModel) {}
}

export class FinalPricingTotalsUpdated implements Action {
  readonly type = CloseoutActionTypes.FinalPricingTotalsUpdated;
  constructor(public payload: FinalPricingTOMmodel) {}
}

export class MaterialPricingUpdated implements Action {
  readonly type = CloseoutActionTypes.MaterialPricingUpdated;
  constructor(public payload: FinalPricingTOMmodel) {}
}

export class LaborPricingUpdated implements Action {
  readonly type = CloseoutActionTypes.LaborPricingUpdated;
  constructor(public payload: FinalPricingTOMmodel) {}
}

export class UpdateLaborPricingModel implements Action {
  readonly type = CloseoutActionTypes.UpdateLaborPricingModel;
  constructor(public payload: LaborPricingModel) {}
}

export class UpdateRentalEquipmentPricingModel implements Action {
  readonly type = CloseoutActionTypes.UpdateRentalEquipmentPricingModel;
  constructor(public payload: RentalEquipmentPricingModel) {}
}

export class UpdateGeneralExpensePricingModel implements Action {
  readonly type = CloseoutActionTypes.UpdateGeneralExpensePricingModel;
  constructor(public payload: GeneralExpensePricingModel) {}
}

export class UpdateSubContractorsPricingModel implements Action {
  readonly type = CloseoutActionTypes.UpdateSubContractorsPricingModel;
  constructor(public payload: SubContractorsPricingModel) {}
}
//END FINAL PRICING

//BEGIN BREAKDOWN
export class LoadBreakdown implements Action {
  readonly type = CloseoutActionTypes.LoadBreakdown;
}

export class BreakdownLoaded implements Action {
  readonly type = CloseoutActionTypes.BreakdownLoaded;
  constructor(public payload: BreakdownPayloadModel) {}
}

export class BreakdownLoadError implements Action {
  readonly type = CloseoutActionTypes.BreakdownLoadError;
  constructor(public payload: any) {}
}

export class CreateBreakdownPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateBreakdownPayloadModel;
  constructor(public payload: BreakdownPayloadModel) {}
}

export class CreateBreakdownPayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateBreakdownPayloadModelSaveError;
  constructor(public payload: any) {}
}

export class CreateBreakdownPayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateBreakdownPayloadModelSaved;
  constructor(public payload: BreakdownPayloadModel) {}
}

export class UpdateGlobalFactorsModel implements Action {
  readonly type = CloseoutActionTypes.UpdateGlobalFactorsModel;
  constructor(public payload: GlobalFactors[]) {}
}

export class UpdateSystemsBreakdownsModel implements Action {
  readonly type = CloseoutActionTypes.UpdateSystemsBreakdownsModel;
  constructor(public payload: Breakdown[]) {}
}

export class UpdateDrawingsBreakdownsModel implements Action {
  readonly type = CloseoutActionTypes.UpdateDrawingsBreakdownsModel;
  constructor(public payload: Breakdown[]) {}
}

//END BREAKDOWN

//BEGIN CLOSEOUT USING LINE ITEM DATA
export class LoadLaborDetailFromLineItem implements Action {
  readonly type = CloseoutActionTypes.LoadLaborDetailFromLineItem;
  constructor(public selectedEstimateId: string) {}
}

export class LoadLaborDetailFromLineItemSuccess implements Action {
  readonly type = CloseoutActionTypes.LoadLaborDetailFromLineItemSuccess;
  constructor(public breakdowns: { drawingBreakdowns: LaborHoursBreakdown[]; wbsBreakdowns: LaborHoursBreakdown[] }) {}
}

export class LoadLineItemError implements Action {
  readonly type = CloseoutActionTypes.LoadLineItemError;
  constructor(public payload: any) {}
}

export const loadBreakdownUsingLineItem = createAction(
  '[Closeout] Load Breakdown Using Line Item',
  props<{ data: BreakdownsPayload; estimateId: string }>()
);

export const loadBreakdownUsingLineItemSuccess = createAction(
  '[Closeout] Load Breakdown Using Line Item Success',
  props<{ data: BreakdownPayloadModel }>()
);

export const loadFinalPricingUsingLineItemFailure = createAction(
  '[Closeout] Load Final Pricing Using Line Item Failure',
  props<{ error: any }>()
);

export const createBreakdownPayloadModelUsingLineItem = createAction(
  '[Closeout] Create Breakdown Using Line Item',
  props<{ data: BreakdownPayloadModel; estimateId: string }>()
);

export const createBreakdownPayloadModelUsingLineItemFailure = createAction(
  '[Closeout] Create Breakdown Using Line Item Failure',
  props<{ error: any }>()
);

export const createBreakdownPayloadModelUsingLineItemSuccess = createAction(
  '[Closeout] Create Breakdown Using Line Item Success',
  props<{ data: BreakdownPayloadModel }>()
);

export const updateGlobalFactorsModelUsingLineItem = createAction(
  '[Closeout] Update Global Factors Breakdown Using Line Item',
  props<{ data: GlobalFactors[]; estimateId: string }>()
);

export const updateDrawingsBreakdownsModelUsingLineItem = createAction(
  '[Closeout] Update Drawings Breakdown Using Line Item',
  props<{ data: Breakdown[]; estimateId: string }>()
);

export const updateWbsBreakdownsModelUsingLineItem = createAction(
  '[Closeout] Update Wbs Breakdown Using Line Item',
  props<{ data: Breakdown[]; estimateId: string }>()
);

export const createEquipmentPayloadModelUsingLineItem = createAction(
  '[Closeout] Create Equipment Using Line Item',
  props<{ data: EquipmentPayloadModel; estimateId: string }>()
);

export const createEquipmentPayloadModelUsingLineItemFailure = createAction(
  '[Closeout] Create Equipment Using Line Item Failure',
  props<{ error: any }>()
);

export const createEquipmentPayloadModelUsingLineItemSuccess = createAction(
  '[Closeout] Create Equipment Using Line Item Success',
  props<{ data: any }>()
);

export const createGeneralExpensePayloadModelUsingLineItem = createAction(
  '[Closeout] Create General Expense Using Line Item',
  props<{ data: GeneralExpensePayloadModel; estimateId: string }>()
);

export const createGeneralExpensePayloadModelUsingLineItemFailure = createAction(
  '[Closeout] Create General Expense Using Line Item Failure',
  props<{ error: any }>()
);

export const createGeneralExpensePayloadModelUsingLineItemSuccess = createAction(
  '[Closeout] Create General Expense Using Line Item Success',
  props<{ data: GeneralExpensePayloadModel }>()
);

export const saveSubPayloadModelUsingLineItem = createAction(
  '[Closeout] Save Sub Using Line Item',
  props<{ data: ContractPayloadModel }>()
);

export const updateSubPayloadModelUsingLineItem = createAction(
  '[Closeout] Update Sub Using Line Item',
  props<{ data: SubContractorGroup; estimateId: string }>()
);

export const createSubPayloadModelUsingLineItemFailure = createAction(
  '[Closeout] Create Sub Using Line Item Failure',
  props<{ error: any }>()
);

export const createSubPayloadModelUsingLineItemSuccess = createAction(
  '[Closeout] Create Sub Using Line Item Success',
  props<{ data: ContractPayloadModel }>()
);

export const updateQuoteSubPayloadModelUsingLineItem = createAction(
  '[Closeout] Update Quote Sub Using Line Item',
  props<{ data: SubContractor; estimateId: string }>()
);

export const createLaborPayloadModelUsingLineItem = createAction(
  '[Closeout] Create Labor Using Line Item',
  props<{ data: LaborPayloadModel; estimateId: string }>()
);

export const createLaborPayloadModelUsingLineItemFailure = createAction(
  '[Closeout] Create Labor Using Line Item Failure',
  props<{ error: any }>()
);

export const createLaborPayloadModelUsingLineItemSuccess = createAction(
  '[Closeout] Create Labor Using Line Item Success',
  props<{ data: LaborPayloadModel }>()
);

export const updateMaterialPricingModelUsingLineItem = createAction(
  '[Closeout] Update Final Pricing Material Using Line Item',
  props<{ data: MaterialPricingModel }>()
);

export const updateMaterialPricingModelUsingLineItemSuccess = createAction(
  '[Closeout] Update Final Pricing Material Using LineItem Success',
  props<{ data: FinalPricingTOMmodel }>()
);

export const createFinalPricingPayloadModelUsingLineItemFailure = createAction(
  '[Closeout] Create Final Pricing Using Line Item Failure',
  props<{ error: any }>()
);

export const updateLaborPricingModelUsingLineItem = createAction(
  '[Closeout] Update Labor Pricing Using Line Item',
  props<{ data: LaborPricingModel }>()
);

export const updateLaborPricingModelUsingLineItemSuccess = createAction(
  '[Closeout] Update Labor Pricing Using Line Item Success',
  props<{ data: FinalPricingTOMmodel }>()
);

export const updateRentalEquipmentPricingModelUsingLineItem = createAction(
  '[Closeout] Update Rental Pricing Using Line Item',
  props<{ data: RentalEquipmentPricingModel }>()
);

export const updateRentalEquipmentPricingModelUsingLineItemSuccess = createAction(
  '[Closeout] Update Rental Pricing Using Line Item Success',
  props<{ data: FinalPricingAdjustmentResponse }>()
);

export const updateGeneralExpensePricingModelUsingLineItem = createAction(
  '[Closeout] Update General Expense Pricing Using Line Item',
  props<{ data: GeneralExpensePricingModel }>()
);

export const updateGeneralExpensePricingModelUsingLineItemSuccess = createAction(
  '[Closeout] Update General Expense Pricing Using Line Item Success',
  props<{ data: FinalPricingAdjustmentResponse }>()
);

export const updateSubContractorsPricingModelUsingLineItem = createAction(
  '[Closeout] Update SubContractors Pricing Using Line Item',
  props<{ data: SubContractorsPricingModel }>()
);

export const updateSubContractorsPricingModelUsingLineItemSuccess = createAction(
  '[Closeout] Update SubContractors Pricing Using Line Item Success',
  props<{ data: FinalPricingAdjustmentResponse }>()
);

export const updateQuotesPricingModelUsingLineItem = createAction(
  '[Closeout] Update Quotes Pricing Using Line Item',
  props<{ data: QuotesPricingModel }>()
);

export const updateQuotesPricingModelUsingLineItemSuccess = createAction(
  '[Closeout] Update Quotes Pricing Using Line Item Success',
  props<{ data: FinalPricingAdjustmentResponse }>()
);

export const updateTotalsUsingLineItem = createAction(
  '[Closeout] Update Totals Using Line Item',
  props<{ data: FinalPricingPayloadModel }>()
);

export const updateTotalsUsingLineItemSuccess = createAction(
  '[Closeout] Update Totals Using Line Item Success',
  props<{ data: FinalPricingTOMmodel }>()
);

export const startLaborUsingLineItem = createAction(
  '[Closeout] Start Labor Using Line Item',
  props<{ data: LaborSection; estimateId: string }>()
);

export const startLaborUsingLineItemSuccess = createAction(
  '[Closeout] Start Labor Using Line Item Success',
  props<{ data: LaborSection }>()
);

export const startLaborUsingLineItemFailure = createAction(
  '[Closeout] Start Labor Using Line Item Failure',
  props<{ error: any }>()
);

export const createLineItemPayload = createAction(
  '[Closeout] Create Line Item Payload',
  props<{ estimateId: string }>()
);

export const updateSubPayloadState = createAction(
  '[Closeout] Update Sub Payload State',
  props<{ contractPayload: ContractPayloadModel; subContractorGroup: SubContractorGroup; estimateId: string }>()
);

export const loadTotalLaborAndTotalPriceFromLineItem = createAction(
  '[Closeout] Load Total Labor And Total Price From Line Item',
  props<{ selectedEstimateId: string }>()
);

export const loadTotalLaborAndTotalPriceFromLineItemSuccess = createAction(
  '[Closeout] Load Total Labor And Total Price From Line Item Success',
  props<{ totalLabor: number; totalPrice: number }>()
);

export const loadTotalLaborAndTotalPriceFromLineItemFailure = createAction(
  '[Closeout] Load Total Labor And Total Price From Line Item Failure',
  props<{ error: any }>()
);

//END CLOSEOUT USING LINE ITEM DATA

//BEGIN COST ALLOCATION
export const loadCostAllocation = createAction('[Closeout] Load Cost Allocation', props<{ estimateId: string }>());

export const costAllocationLoaded = createAction(
  '[Closeout] Cost Allocation Loaded',
  props<{ payload: CostAllocation[] }>()
);

export const costAllocationLoadError = createAction('[Closeout] Cost Allocation Load Error', props<{ error: any }>());

export const updateCostAllocation = createAction(
  '[Closeout] Update Cost Allocation',
  props<{ updates: UpdateWbsCostAllocation[] }>()
);

export const updateCostAllocationSuccess = createAction(
  '[Closeout] Update Cost Allocation Success',
  props<{ payload: CostAllocation[] }>()
);

export const updateCostAllocationError = createAction(
  '[Closeout] Update Cost Allocation Error',
  props<{ error: any }>()
);

export const deleteWbsCostAllocation = createAction(
  '[Closeout] Delete WBS Cost Allocation',
  props<{ request: DeleteWbsCostAllocationRequest }>()
);

export const deleteWbsCostAllocationSuccess = createAction(
  '[Closeout] Delete WBS Cost Allocation Success',
  props<{ costAllocationIdsAffected: string[]; wbsCostAllocationTagIdsDeleted: string[] }>()
);

export const deleteWbsCostAllocationFailure = createAction(
  '[Closeout] Delete WBS Cost Allocation Failure',
  props<{ error: any }>()
);
//END COST ALLOCATION

export type CloseoutAction =
  | ApiErrorCloseout
  | StartLabor
  | LaborStarted
  | LaborStartedError
  | LoadLabor
  | LaborLoaded
  | TotalLaborLoaded
  | LaborLoadError
  | LoadTotalLabor
  | LoadTotalLaborUsingLineItemData
  | CreateLaborPayloadModel
  | CreateLaborPayloadModelSaved
  | CreateLaborPayloadModelSaveError
  | LoadEquipment
  | UnloadEquipment
  | EquipmentLoaded
  | EquipmentLoadError
  | CreateEquipmentPayloadModel
  | CreateEquipmentPayloadModelSaved
  | CreateEquipmentPayloadModelSaveError
  | LoadGeneralExpense
  | UnloadGeneralExpense
  | GeneralExpenseLoaded
  | GeneralExpenseLoadError
  | CreateGeneralExpensePayloadModel
  | CreateGeneralExpensePayloadModelSaveError
  | CreateGeneralExpensePayloadModelSaved
  | LoadSub
  | UnloadSubcontractors
  | SubLoaded
  | SubLoadError
  | CreateSubPayloadModel
  | CreateSubPayloadModelSaved
  | CreateSubPayloadModelSaveError
  | UpdateSubPayloadModel
  | UpdateQuoteSubPayloadModel
  | LoadFinalPricing
  | FinalPricingLoaded
  | FinalPricingLoadError
  | CreateFinalPricingPayloadModel
  | CreateFinalPricingPayloadModelSaveError
  | CreateFinalPricingPayloadModelSaved
  | UpdateMaterialPricingModel
  | MaterialPricingUpdated
  | LaborPricingUpdated
  | UpdateRentalEquipmentPricingModel
  | UpdateGeneralExpensePricingModel
  | UpdateSubContractorsPricingModel
  | RentalEquipmentUpdated
  | GeneralExpenseUpdated
  | SubContractorUpdated
  | LoadBreakdown
  | BreakdownLoaded
  | BreakdownLoadError
  | CreateBreakdownPayloadModel
  | CreateBreakdownPayloadModelSaved
  | CreateBreakdownPayloadModelSaveError
  | UpdateGlobalFactorsModel
  | UpdateSystemsBreakdownsModel
  | UpdateDrawingsBreakdownsModel
  | ResetFinalPricing
  | CaptureQuotationSnapshot
  | DiscardQuotationSnapshot
  | FinalPricingTotalsUpdated
  | UpdateLaborPricingModel
  | UpdateTotals
  | LoadLaborDetailFromLineItem
  | LoadLaborDetailFromLineItemSuccess
  | LoadLineItemError;

export const fromCloseoutActions = {
  ApiErrorCloseout,
  StartLabor,
  LaborStarted,
  LaborStartedError,
  LoadLabor,
  LoadTotalLabor,
  LaborLoaded,
  TotalLaborLoaded,
  LaborLoadError,
  LoadTotalLaborUsingLineItemData,

  CreateLaborPayloadModel,
  CreateLaborPayloadModelSaved,
  CreateLaborPayloadModelSaveError,

  LoadEquipment,
  UnloadEquipment,
  EquipmentLoaded,
  EquipmentLoadError,

  CreateEquipmentPayloadModel,
  CreateEquipmentPayloadModelSaved,
  CreateEquipmentPayloadModelSaveError,

  LoadGeneralExpense,
  UnloadGeneralExpense,
  GeneralExpenseLoaded,
  GeneralExpenseLoadError,

  CreateGeneralExpensePayloadModel,
  CreateGeneralExpensePayloadModelSaveError,
  CreateGeneralExpensePayloadModelSaved,

  LoadSub,
  UnloadSubcontractors,
  SubLoaded,
  SubLoadError,

  CreateSubPayloadModel,
  CreateSubPayloadModelSaved,
  CreateSubPayloadModelSaveError,
  UpdateSubPayloadModel,
  UpdateQuoteSubPayloadModel,

  LoadFinalPricing,
  FinalPricingLoaded,
  FinalPricingLoadError,
  CreateFinalPricingPayloadModel,
  CreateFinalPricingPayloadModelSaveError,
  CreateFinalPricingPayloadModelSaved,
  UpdateMaterialPricingModel,
  MaterialPricingUpdated,
  LaborPricingUpdated,
  UpdateLaborPricingModel,
  UpdateRentalEquipmentPricingModel,
  UpdateGeneralExpensePricingModel,
  UpdateSubContractorsPricingModel,
  RentalEquipmentUpdated,
  GeneralExpenseUpdated,
  SubContractorUpdated,

  LoadBreakdown,
  BreakdownLoaded,
  BreakdownLoadError,

  CreateBreakdownPayloadModel,
  CreateBreakdownPayloadModelSaved,
  CreateBreakdownPayloadModelSaveError,
  UpdateGlobalFactorsModel,
  UpdateSystemsBreakdownsModel,
  UpdateDrawingsBreakdownsModel,
  FinalPricingTotalsUpdated,
  CaptureQuotationSnapshot,
  DiscardQuotationSnapshot,
  LoadLaborDetailFromLineItem,
  LoadLaborDetailFromLineItemSuccess,
  LoadLineItemError,
};
