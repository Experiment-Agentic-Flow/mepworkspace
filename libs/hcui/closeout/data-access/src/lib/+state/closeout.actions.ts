import { Action } from '@ngrx/store';
import { LaborSection } from './closeout.reducer';
import {
  LaborPayloadModel, EquipmentPayloadModel, GeneralExpensePayloadModel, ContractPayloadModel, SubContractorGroup,
  SubContractor, FinalPricingPayloadModel, MaterialPricingModel, LaborPricingModel, RentalEquipmentPricingModel,
  GeneralExpensePricingModel, SubContractorsPricingModel, FinalPricingAdjustmentResponse, FinalPricingTOMmodel, AllLaborPayloadModel,
  Breakdown, BreakdownPayloadModel, GlobalFactors, BreakdownsPayload, LaborHoursBreakdown
} from '../models';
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
  UpdateSubPayloadModel = "[Closeout] Update Sub",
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
  UpdateWbsBreakdownsModel = '[Closeout] Update Wbs Breakdown',
  StartLabor = "[Closeout] StartLabor",
  LaborStarted = "[Closeout]  LaborStarted",
  LaborStartedError = "[Closeout] LaborStartedError",
  RentalEquipmentUpdated = "[Closeout] RentalEquipmentUpdated",
  GeneralExpenseUpdated = "[Closeout] GeneralExpenseUpdated",
  SubContractorUpdated = "[Closeout] SubContrctorUpdated",
  MaterialPricingUpdated = "[Closeout]  MaterialPricingUpdated",
  LaborPricingUpdated = "[Closeout] LaborPricingUpdated",
  ResetFinalPricing = "[Closeout] ResetFinalPricing",
  UpdateTotals = "[Closeout] UpdateTotals",
  FinalPricingTotalsUpdated = "[Closeout] FinalPricingTotalsUpdated",
  LoadTotalLabor = "[Closeout] LoadTotalLabor",
  TotalLaborLoaded = "[Closeout] TotalLaborLoaded",
  LoadTotalLaborUsingLineItemData = "[Closeout] LoadTotalLabor Using Line Item Data",
  LoadTotalLaborFromLineItem = "[Closeout] Load Total Labor From Line Item",
  LoadTotalLaborFromLineItemSuccess = "[Closeout] Load Total Labor From Line Item Success",
  LoadLaborDetailFromLineItem = "[Closeout] Load Labor Detail From Line Item",
  LoadLaborDetailFromLineItemSuccess = "[Closeout] Load Labor Detail From Line Item Success",
  LoadTotalPriceFromLineItem = "[Closeout] Load Total Price From Line Item",
  LoadTotalPriceFromLineItemSuccess = "[Closeout] Load Total Price From Line Item Success",
  LoadFinalPricingUsingLineItemData = "[Closeout] Load Final Pricing Using Line Item Data",
  LoadLineItemError = "[Closeout] Load Line Item Error",
  LoadBreakdownUsingLineItemData = '[Closeout] Load Breakdown Using Line Item Data',
  BreakdownLoadedUsingLineItemData = '[Closeout] Breakdown Loaded Using Line Item Data',
  FinalPricingLoadUsingLineItemDataError = '[Closeout] Final Pricing Load Using Line Item Data Error',
  CreateBreakdownPayloadModelUsingLineItemData = '[Closeout] Save Breakdown Using Line Item Data',
  CreateBreakdownPayloadModelUsingLineItemDataSaved = '[Closeout] Breakdown Saved Using Line Item Data',
  CreateBreakdownPayloadModelUsingLineItemDataSaveError = '[Closeout] Breakdown Save Error Using Line Item Data',
  UpdateGlobalFactorsModelUsingLineItemData = '[Closeout] Update Global Factors Breakdown Using Line Item Data',
  UpdateSystemsBreakdownsModelUsingLineItemData = '[Closeout] Update Systems Breakdown Using Line Item Data',
  UpdateDrawingsBreakdownsModelUsingLineItemData = '[Closeout] Update Drawings Breakdown Using Line Item Data',
  UpdateWbsBreakdownsModelUsingLineItemData = '[Closeout] Update Wbs Breakdown Using Line Item Data',
  CreateEquipmentPayloadModelUsingLineItemData = '[Closeout] Save Equipment Using Line Item Data',
  CreateEquipmentPayloadModelUsingLineItemDataSaved = '[Closeout] Equipment Saved Using Line Item Data',
  CreateEquipmentPayloadModelUsingLineItemDataSaveError = '[Closeout] Equipment Save Error Using Line Item Data',
  CreateGeneralExpensePayloadModelUsingLineItemData = '[Closeout] Save General Expense Using Line Item Data',
  CreateGeneralExpensePayloadModelUsingLineItemDataSaved = '[Closeout] General Expense Saved Using Line Item Data',
  CreateGeneralExpensePayloadModelUsingLineItemDataSaveError = '[Closeout] General Expense Save Error Using Line Item Data',
  UpdateSubPayloadModelUsingLineItemData = '[Closeout] Update Sub Using Line Item Data',
  CreateSubPayloadModelUsingLineItemDataSaved = '[Closeout] Sub Saved Using Line Item Data',
  CreateSubPayloadModelUsingLineItemDataSaveError = '[Closeout] Sub Save Error Using Line Item Data',
  UpdateQuoteSubPayloadModelUsingLineItemData = '[Closeout] Update Quote Sub Using Line Item Data',
  CreateLaborPayloadModelUsingLineItemData = '[Closeout] Create Labor Using Line Item Data',
  CreateLaborPayloadModelUsingLineItemDataSaved = '[Closeout] Labor Saved Using Line Item Data',
  CreateLaborPayloadModelUsingLineItemDataSaveError = '[Closeout] Labor Save Error Using Line Item Data',
  UpdateMaterialPricingModelUsingLineItemData = '[Closeout] Update Final Pricing Material Using Line Item Data',
  MaterialPricingUpdatedUsingLineItemData = "[Closeout]  Material Pricing Updated Using Line Item Data",
  CreateFinalPricingPayloadModelUsingLineItemDataSaveError = '[Closeout] Final Pricing Using Line Item Data Save Error',
  UpdateLaborPricingModelUsingLineItemData = '[Closeout] Update Final Pricing Labor Using Line Item Data',
  LaborPricingUpdatedUsingLineItemData = "[Closeout] Labor Pricing Updated Using Line Item Data",
  UpdateRentalEquipmentPricingModelUsingLineItemData = '[Closeout] Update Final Pricing Rental Equipment Using Line Item Data',
  RentalEquipmentUpdatedUsingLineItemData = "[Closeout] Rental Equipment Updated Using Line Item Data",
  UpdateGeneralExpensePricingModelUsingLineItemData = '[Closeout] Update Final Pricing General Expense Using Line Item Data',
  GeneralExpenseUpdatedUsingLineItemData = "[Closeout] General Expense Updated Using Line Item Data",
  UpdateSubContractorsPricingModelUsingLineItemData = '[Closeout] Update Final Pricing Subcontractors Using Line Item Data',
  SubContractorUpdatedUsingLineItemData = "[Closeout] Sub Contrctor Updated Using Line Item Data",
  UpdateTotalsUsingLineItemData = "[Closeout] Update Totals Using Line Item Data",
  FinalPricingTotalsUpdatedUsingLineItemData = "[Closeout] Final Pricing Totals Updated Using Line Item Data",

  CreateLineItemPayload = "[Closeout] Create Line Item Payload",
  CreateLineItemPayloadError = "[Closeout] Create Line Item Payload"
}

export class ApiErrorCloseout implements Action {
  readonly type = CloseoutActionTypes.ApiErrorCloseout;
  constructor(public payload: any) { }
}

export class StartLabor implements Action {
  readonly type = CloseoutActionTypes.StartLabor;
  constructor(public payload: LaborSection) { }
}

export class LaborStarted implements Action {
  readonly type = CloseoutActionTypes.LaborStarted;
  constructor(public payload: LaborSection) { }
}

export class LaborStartedError implements Action {
  readonly type = CloseoutActionTypes.LaborStartedError;
  constructor(public payload: any) { }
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
  constructor(public payload: BreakdownsPayload) {}
}

export class LaborLoaded implements Action {
  readonly type = CloseoutActionTypes.LaborLoaded;
  constructor(public payload: LaborPayloadModel) { }
}

export class TotalLaborLoaded implements Action {
  readonly type = CloseoutActionTypes.TotalLaborLoaded;
  constructor(public payload: AllLaborPayloadModel) { }
}

export class LaborLoadError implements Action {
  readonly type = CloseoutActionTypes.LaborLoadError;
  constructor(public payload: any) { }
}

export class CreateLaborPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateLaborPayloadModel;
  constructor(public payload: LaborPayloadModel) { }
}

export class CreateLaborPayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateLaborPayloadModelSaveError;
  constructor(public payload: any) { }
}

export class CreateLaborPayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateLaborPayloadModelSaved;
  constructor(public payload: LaborPayloadModel) { }
}
//END LABOR

//BEGIN EQUIPMENT
export class LoadEquipment implements Action {
  readonly type = CloseoutActionTypes.LoadEquipment;
}

export class UnloadEquipment implements Action {
  readonly type = CloseoutActionTypes.UnloadEquipment;
}

export class EquipmentLoaded implements Action {
  readonly type = CloseoutActionTypes.EquipmentLoaded;
  constructor(public payload: EquipmentPayloadModel) { }
}

export class EquipmentLoadError implements Action {
  readonly type = CloseoutActionTypes.EquipmentLoadError;
  constructor(public payload: any) { }
}

export class CreateEquipmentPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateEquipmentPayloadModel;
  constructor(public payload: EquipmentPayloadModel) { }
}

export class CreateEquipmentPayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateEquipmentPayloadModelSaveError;
  constructor(public payload: any) { }
}

export class CreateEquipmentPayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateEquipmentPayloadModelSaved;
  constructor(public payload: EquipmentPayloadModel) { }
}
//END EQUIPMENT

//BEGIN GENERAL EXPENSE
export class LoadGeneralExpense implements Action {
  readonly type = CloseoutActionTypes.LoadGeneralExpense;
}

export class UnloadGeneralExpense implements Action {
  readonly type = CloseoutActionTypes.UnloadGeneralExpense;
}

export class GeneralExpenseLoaded implements Action {
  readonly type = CloseoutActionTypes.GeneralExpenseLoaded;
  constructor(public payload: GeneralExpensePayloadModel) { }
}

export class GeneralExpenseLoadError implements Action {
  readonly type = CloseoutActionTypes.GeneralExpenseLoadError;
  constructor(public payload: any) { }
}

export class CreateGeneralExpensePayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateGeneralExpensePayloadModel;
  constructor(public payload: GeneralExpensePayloadModel) { }
}

export class CreateGeneralExpensePayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateGeneralExpensePayloadModelSaveError;
  constructor(public payload: any) { }
}

export class CreateGeneralExpensePayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateGeneralExpensePayloadModelSaved;
  constructor(public payload: GeneralExpensePayloadModel) { }
}
//END GENERAL EXPENSE

//BEGIN SUBCONTRACTORS
export class LoadSub implements Action {
  readonly type = CloseoutActionTypes.LoadSub;
}

export class UnloadSubcontractors implements Action {
  readonly type = CloseoutActionTypes.UnloadSubcontractors;
}

export class SubLoaded implements Action {
  readonly type = CloseoutActionTypes.SubLoaded;
  constructor(public payload: ContractPayloadModel) { }
}

export class SubLoadError implements Action {
  readonly type = CloseoutActionTypes.SubLoadError;
  constructor(public payload: any) { }
}

export class CreateSubPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateSubPayloadModel;
  constructor(public payload: ContractPayloadModel) { }
}

export class UpdateSubPayloadModel implements Action {
  readonly type = CloseoutActionTypes.UpdateSubPayloadModel;
  constructor(public payload: SubContractorGroup) { }
}

export class UpdateQuoteSubPayloadModel implements Action {
  readonly type = CloseoutActionTypes.UpdateQuoteSubPayloadModel;
  constructor(public payload: SubContractor) { }
}

export class CreateSubPayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateSubPayloadModelSaveError;
  constructor(public payload: any) { }
}

export class CreateSubPayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateSubPayloadModelSaved;
  constructor(public payload: ContractPayloadModel) { }
}
//END SUBCONTRACTORS



//BEGIN FINAL PRICING
export class LoadFinalPricing implements Action {
  readonly type = CloseoutActionTypes.LoadFinalPricing;
}

export class LoadFinalPricingUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.LoadFinalPricingUsingLineItemData;
  constructor(public payload: {selectedEstimateId: string, lineItemPayload: BreakdownsPayload} ) { }
}

export class FinalPricingLoaded implements Action {
  readonly type = CloseoutActionTypes.FinalPricingLoaded;
  constructor(public payload: FinalPricingPayloadModel) { }
}

export class FinalPricingLoadError implements Action {
  readonly type = CloseoutActionTypes.FinalPricingLoadError;
  constructor(public payload: any) { }
}

export class CreateFinalPricingPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateFinalPricingPayloadModel;
  constructor(public payload: FinalPricingPayloadModel) { }
}

export class CreateFinalPricingPayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateFinalPricingPayloadModelSaveError;
  constructor(public payload: any) { }
}

export class CreateFinalPricingPayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateFinalPricingPayloadModelSaved;
  constructor(public payload: FinalPricingPayloadModel) { }
}

export class RentalEquipmentUpdated implements Action {
  readonly type = CloseoutActionTypes.RentalEquipmentUpdated;
  constructor(public payload: FinalPricingAdjustmentResponse) { }
}

export class GeneralExpenseUpdated implements Action {
  readonly type = CloseoutActionTypes.GeneralExpenseUpdated;
  constructor(public payload: FinalPricingAdjustmentResponse) { }
}

export class SubContractorUpdated implements Action {
  readonly type = CloseoutActionTypes.SubContractorUpdated;
  constructor(public payload: FinalPricingAdjustmentResponse) { }
}

export class UpdateMaterialPricingModel implements Action {
  readonly type = CloseoutActionTypes.UpdateMaterialPricingModel;
  constructor(public payload: MaterialPricingModel) { }
}

export class ResetFinalPricing implements Action {
  readonly type = CloseoutActionTypes.ResetFinalPricing;
}

export class UpdateTotals implements Action {
  readonly type = CloseoutActionTypes.UpdateTotals;
  constructor(public payload: FinalPricingPayloadModel) { }
}

export class FinalPricingTotalsUpdated implements Action {
  readonly type = CloseoutActionTypes.FinalPricingTotalsUpdated;
  constructor(public payload: FinalPricingTOMmodel) { }
}

export class MaterialPricingUpdated implements Action {
  readonly type = CloseoutActionTypes.MaterialPricingUpdated;
  constructor(public payload: FinalPricingTOMmodel) { }
}


export class LaborPricingUpdated implements Action {
  readonly type = CloseoutActionTypes.LaborPricingUpdated;
  constructor(public payload: FinalPricingTOMmodel) { }
}

export class UpdateLaborPricingModel implements Action {
  readonly type = CloseoutActionTypes.UpdateLaborPricingModel;
  constructor(public payload: LaborPricingModel) { }
}

export class UpdateRentalEquipmentPricingModel implements Action {
  readonly type = CloseoutActionTypes.UpdateRentalEquipmentPricingModel;
  constructor(public payload: RentalEquipmentPricingModel) { }
}

export class UpdateGeneralExpensePricingModel implements Action {
  readonly type = CloseoutActionTypes.UpdateGeneralExpensePricingModel;
  constructor(public payload: GeneralExpensePricingModel) { }
}

export class UpdateSubContractorsPricingModel implements Action {
  readonly type = CloseoutActionTypes.UpdateSubContractorsPricingModel;
  constructor(public payload: SubContractorsPricingModel) { }
}
//END FINAL PRICING

//BEGIN BREAKDOWN
export class LoadBreakdown implements Action {
  readonly type = CloseoutActionTypes.LoadBreakdown;
}

export class BreakdownLoaded implements Action {
  readonly type = CloseoutActionTypes.BreakdownLoaded;
  constructor(public payload: BreakdownPayloadModel) { }
}

export class BreakdownLoadError implements Action {
  readonly type = CloseoutActionTypes.BreakdownLoadError;
  constructor(public payload: any) { }
}

export class CreateBreakdownPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateBreakdownPayloadModel;
  constructor(public payload: BreakdownPayloadModel) { }
}

export class CreateBreakdownPayloadModelSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateBreakdownPayloadModelSaveError;
  constructor(public payload: any) { }
}

export class CreateBreakdownPayloadModelSaved implements Action {
  readonly type = CloseoutActionTypes.CreateBreakdownPayloadModelSaved;
  constructor(public payload: BreakdownPayloadModel) { }
}

export class UpdateGlobalFactorsModel implements Action {
  readonly type = CloseoutActionTypes.UpdateGlobalFactorsModel;
  constructor(public payload: GlobalFactors[]) { }
}

export class UpdateSystemsBreakdownsModel implements Action {
  readonly type = CloseoutActionTypes.UpdateSystemsBreakdownsModel;
  constructor(public payload: Breakdown[]) { }
}

export class UpdateDrawingsBreakdownsModel implements Action {
  readonly type = CloseoutActionTypes.UpdateDrawingsBreakdownsModel;
  constructor(public payload: Breakdown[]) { }
}


export class UpdateWbsBreakdownsModel implements Action {
  readonly type = CloseoutActionTypes.UpdateWbsBreakdownsModel;
  constructor(public payload: Breakdown[]) { }
}

//END BREAKDOWN

//BEGIN CLOSEOUT USING LINE ITEM DATA
export class LoadTotalLaborFromLineItem implements Action {
  readonly type = CloseoutActionTypes.LoadTotalLaborFromLineItem;
  constructor(public selectedEstimateId: string) { }
}

export class LoadTotalLaborFromLineItemSuccess implements Action {
  readonly type = CloseoutActionTypes.LoadTotalLaborFromLineItemSuccess;
  constructor(public totalLabor: number) { }
}

export class LoadLaborDetailFromLineItem implements Action {
  readonly type = CloseoutActionTypes.LoadLaborDetailFromLineItem;
  constructor(public selectedEstimateId: string) { }
}

export class LoadLaborDetailFromLineItemSuccess implements Action {
  readonly type = CloseoutActionTypes.LoadLaborDetailFromLineItemSuccess;
  constructor(public breakdowns: {drawingBreakdowns: LaborHoursBreakdown[], wbsBreakdowns: LaborHoursBreakdown[]}) { }
}

export class LoadTotalPriceFromLineItem implements Action {
  readonly type = CloseoutActionTypes.LoadTotalPriceFromLineItem;
  constructor(public selectedEstimateId: string) { }
}

export class LoadTotalPriceFromLineItemSuccess implements Action {
  readonly type = CloseoutActionTypes.LoadTotalPriceFromLineItemSuccess;
  constructor(public totalPrice: number) { }
}

export class LoadLineItemError implements Action {
  readonly type = CloseoutActionTypes.LoadLineItemError;
  constructor(public payload: any) { }
}

export class LoadBreakdownUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.LoadBreakdownUsingLineItemData;
  constructor(public payload: BreakdownsPayload) {}
}

export class BreakdownLoadedUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.BreakdownLoadedUsingLineItemData;
  constructor(public payload: BreakdownPayloadModel) { }
}

export class FinalPricingLoadUsingLineItemDataError implements Action {
  readonly type = CloseoutActionTypes.FinalPricingLoadUsingLineItemDataError;
  constructor(public payload: any) { }
}

export class CreateBreakdownPayloadModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.CreateBreakdownPayloadModelUsingLineItemData;
  constructor(public payload: BreakdownPayloadModel) {}
}

export class CreateBreakdownPayloadModelUsingLineItemDataSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateBreakdownPayloadModelUsingLineItemDataSaveError;
  constructor(public payload: any) { }
}

export class CreateBreakdownPayloadModelUsingLineItemDataSaved implements Action {
  readonly type = CloseoutActionTypes.CreateBreakdownPayloadModelUsingLineItemDataSaved;
  constructor(public payload: BreakdownPayloadModel) { }
}

export class UpdateGlobalFactorsModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateGlobalFactorsModelUsingLineItemData;
  constructor(public payload: GlobalFactors[]) {}
}

export class UpdateSystemsBreakdownsModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateSystemsBreakdownsModelUsingLineItemData;
  constructor(public payload: Breakdown[]) {}
}

export class UpdateDrawingsBreakdownsModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateDrawingsBreakdownsModelUsingLineItemData;
  constructor(public payload: Breakdown[]) {}
}

export class UpdateWbsBreakdownsModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateWbsBreakdownsModelUsingLineItemData;
  constructor(public payload: Breakdown[]) {}
}

export class CreateEquipmentPayloadModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.CreateEquipmentPayloadModelUsingLineItemData;
  constructor(public payload: EquipmentPayloadModel) { }
}

export class CreateEquipmentPayloadModelUsingLineItemDataSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateEquipmentPayloadModelUsingLineItemDataSaveError;
  constructor(public payload: any) { }
}

export class CreateEquipmentPayloadModelUsingLineItemDataSaved implements Action {
  readonly type = CloseoutActionTypes.CreateEquipmentPayloadModelUsingLineItemDataSaved;
  constructor(public payload: EquipmentPayloadModel) { }
}

export class CreateGeneralExpensePayloadModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.CreateGeneralExpensePayloadModelUsingLineItemData;
  constructor(public payload: GeneralExpensePayloadModel) { }
}

export class CreateGeneralExpensePayloadModelUsingLineItemDataSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateGeneralExpensePayloadModelUsingLineItemDataSaveError;
  constructor(public payload: any) { }
}

export class CreateGeneralExpensePayloadModelUsingLineItemDataSaved implements Action {
  readonly type = CloseoutActionTypes.CreateGeneralExpensePayloadModelUsingLineItemDataSaved;
  constructor(public payload: GeneralExpensePayloadModel) { }
}

export class UpdateSubPayloadModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateSubPayloadModelUsingLineItemData;
  constructor(public payload: SubContractorGroup) { }
}

export class CreateSubPayloadModelUsingLineItemDataSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateSubPayloadModelUsingLineItemDataSaveError;
  constructor(public payload: any) { }
}

export class CreateSubPayloadModelUsingLineItemDataSaved implements Action {
  readonly type = CloseoutActionTypes.CreateSubPayloadModelUsingLineItemDataSaved;
  constructor(public payload: ContractPayloadModel) { }
}

export class UpdateQuoteSubPayloadModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateQuoteSubPayloadModelUsingLineItemData;
  constructor(public payload: SubContractor) { }
}

export class CreateLaborPayloadModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.CreateLaborPayloadModelUsingLineItemData;
  constructor(public payload: LaborPayloadModel) { }
}

export class CreateLaborPayloadModelUsingLineItemDataSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateLaborPayloadModelUsingLineItemDataSaveError;
  constructor(public payload: any) { }
}

export class CreateLaborPayloadModelUsingLineItemDataSaved implements Action {
  readonly type = CloseoutActionTypes.CreateLaborPayloadModelUsingLineItemDataSaved;
  constructor(public payload: LaborPayloadModel) { }
}

export class UpdateMaterialPricingModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateMaterialPricingModelUsingLineItemData;
  constructor(public payload: MaterialPricingModel) { }
}

export class MaterialPricingUpdatedUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.MaterialPricingUpdatedUsingLineItemData;
  constructor(public payload: FinalPricingTOMmodel) { }
}

export class CreateFinalPricingPayloadModelUsingLineItemDataSaveError implements Action {
  readonly type = CloseoutActionTypes.CreateFinalPricingPayloadModelUsingLineItemDataSaveError;
  constructor(public payload: any) { }
}

export class UpdateLaborPricingModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateLaborPricingModelUsingLineItemData;
  constructor(public payload: LaborPricingModel) { }
}

export class LaborPricingUpdatedUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.LaborPricingUpdatedUsingLineItemData;
  constructor(public payload: FinalPricingTOMmodel) { }
}

export class UpdateRentalEquipmentPricingModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateRentalEquipmentPricingModelUsingLineItemData;
  constructor(public payload: RentalEquipmentPricingModel) { }
}

export class RentalEquipmentUpdatedUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.RentalEquipmentUpdatedUsingLineItemData;
  constructor(public payload: FinalPricingAdjustmentResponse) { }
}

export class UpdateGeneralExpensePricingModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateGeneralExpensePricingModelUsingLineItemData;
  constructor(public payload: GeneralExpensePricingModel) { }
}

export class GeneralExpenseUpdatedUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.GeneralExpenseUpdatedUsingLineItemData;
  constructor(public payload: FinalPricingAdjustmentResponse) { }
}

export class UpdateSubContractorsPricingModelUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateSubContractorsPricingModelUsingLineItemData;
  constructor(public payload: SubContractorsPricingModel) { }
}

export class SubContractorUpdatedUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.SubContractorUpdatedUsingLineItemData;
  constructor(public payload: FinalPricingAdjustmentResponse) { }
}

export class UpdateTotalsUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.UpdateTotalsUsingLineItemData;
  constructor(public payload: FinalPricingPayloadModel) { }
}

export class FinalPricingTotalsUpdatedUsingLineItemData implements Action {
  readonly type = CloseoutActionTypes.FinalPricingTotalsUpdatedUsingLineItemData;
  constructor(public payload: FinalPricingTOMmodel) { }
}

export class CreateLineItemPayload implements Action {
  readonly type = CloseoutActionTypes.CreateLineItemPayload;
}

export class CreateLineItemPayloadError implements Action {
  readonly type = CloseoutActionTypes.CreateLineItemPayloadError;
  constructor(public payload: any) { }
}
//END CLOSEOUT USING LINE ITEM DATA

export type CloseoutAction =
  ApiErrorCloseout |
  StartLabor |
  LaborStarted |
  LaborStartedError |
  LoadLabor |
  LaborLoaded |
  TotalLaborLoaded |
  LaborLoadError |
  LoadTotalLabor |
  LoadTotalLaborUsingLineItemData |

  CreateLaborPayloadModel |
  CreateLaborPayloadModelSaved |
  CreateLaborPayloadModelSaveError |


  LoadEquipment |
  UnloadEquipment |
  EquipmentLoaded |
  EquipmentLoadError |

  CreateEquipmentPayloadModel |
  CreateEquipmentPayloadModelSaved |
  CreateEquipmentPayloadModelSaveError |


  LoadGeneralExpense |
  UnloadGeneralExpense |
  GeneralExpenseLoaded |
  GeneralExpenseLoadError |

  CreateGeneralExpensePayloadModel |
  CreateGeneralExpensePayloadModelSaveError |
  CreateGeneralExpensePayloadModelSaved |

  LoadSub |
  UnloadSubcontractors |
  SubLoaded |
  SubLoadError |

  CreateSubPayloadModel |
  CreateSubPayloadModelSaved |
  CreateSubPayloadModelSaveError |
  UpdateSubPayloadModel |
  UpdateQuoteSubPayloadModel |

  LoadFinalPricing |
  LoadFinalPricingUsingLineItemData |
  FinalPricingLoaded |
  FinalPricingLoadError |
  CreateFinalPricingPayloadModel |
  CreateFinalPricingPayloadModelSaveError |
  CreateFinalPricingPayloadModelSaved |
  UpdateMaterialPricingModel |
  MaterialPricingUpdated |
  LaborPricingUpdated |
  UpdateRentalEquipmentPricingModel |
  UpdateGeneralExpensePricingModel |
  UpdateSubContractorsPricingModel |
  RentalEquipmentUpdated |
  GeneralExpenseUpdated |
  SubContractorUpdated |


  LoadBreakdown |
  BreakdownLoaded |
  BreakdownLoadError |

  CreateBreakdownPayloadModel |
  CreateBreakdownPayloadModelSaved |
  CreateBreakdownPayloadModelSaveError |
  UpdateGlobalFactorsModel |
  UpdateSystemsBreakdownsModel |
  UpdateDrawingsBreakdownsModel |
  UpdateWbsBreakdownsModel |

  ResetFinalPricing |
  FinalPricingTotalsUpdated|
  UpdateLaborPricingModel|
  UpdateTotals|

  LoadTotalLaborFromLineItem |
  LoadTotalLaborFromLineItemSuccess |
  LoadLaborDetailFromLineItem |
  LoadLaborDetailFromLineItemSuccess |
  LoadTotalPriceFromLineItem |
  LoadTotalPriceFromLineItemSuccess |
  LoadLineItemError |
  LoadBreakdownUsingLineItemData |
  BreakdownLoadedUsingLineItemData |
  FinalPricingLoadUsingLineItemDataError |
  CreateBreakdownPayloadModelUsingLineItemData |
  CreateBreakdownPayloadModelUsingLineItemDataSaved |
  CreateBreakdownPayloadModelUsingLineItemDataSaveError |
  UpdateGlobalFactorsModelUsingLineItemData |
  UpdateSystemsBreakdownsModelUsingLineItemData |
  UpdateDrawingsBreakdownsModelUsingLineItemData |
  UpdateWbsBreakdownsModelUsingLineItemData |
  CreateEquipmentPayloadModelUsingLineItemData |
  CreateEquipmentPayloadModelUsingLineItemDataSaved |
  CreateEquipmentPayloadModelUsingLineItemDataSaveError |
  CreateGeneralExpensePayloadModelUsingLineItemData |
  CreateGeneralExpensePayloadModelUsingLineItemDataSaved |
  CreateGeneralExpensePayloadModelUsingLineItemDataSaveError |
  UpdateSubPayloadModelUsingLineItemData |
  CreateSubPayloadModelUsingLineItemDataSaved |
  CreateSubPayloadModelUsingLineItemDataSaveError |
  UpdateQuoteSubPayloadModelUsingLineItemData |
  CreateLaborPayloadModelUsingLineItemData |
  CreateLaborPayloadModelUsingLineItemDataSaved |
  CreateLaborPayloadModelUsingLineItemDataSaveError |
  UpdateMaterialPricingModelUsingLineItemData |
  MaterialPricingUpdatedUsingLineItemData |
  CreateFinalPricingPayloadModelUsingLineItemDataSaveError |
  UpdateLaborPricingModelUsingLineItemData |
  LaborPricingUpdatedUsingLineItemData |
  UpdateRentalEquipmentPricingModelUsingLineItemData |
  RentalEquipmentUpdatedUsingLineItemData |
  UpdateGeneralExpensePricingModelUsingLineItemData |
  GeneralExpenseUpdatedUsingLineItemData |
  UpdateSubContractorsPricingModelUsingLineItemData |
  SubContractorUpdatedUsingLineItemData |
  UpdateTotalsUsingLineItemData |
  FinalPricingTotalsUpdatedUsingLineItemData |

  CreateLineItemPayloadError |
  CreateLineItemPayload;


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
  LoadFinalPricingUsingLineItemData,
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
  UpdateWbsBreakdownsModel,

  FinalPricingTotalsUpdated,

  LoadTotalLaborFromLineItem,
  LoadTotalLaborFromLineItemSuccess,
  LoadLaborDetailFromLineItem,
  LoadLaborDetailFromLineItemSuccess,
  LoadTotalPriceFromLineItem,
  LoadTotalPriceFromLineItemSuccess,
  LoadLineItemError,
  LoadBreakdownUsingLineItemData,
  BreakdownLoadedUsingLineItemData,
  FinalPricingLoadUsingLineItemDataError,
  CreateBreakdownPayloadModelUsingLineItemData,
  CreateBreakdownPayloadModelUsingLineItemDataSaved,
  CreateBreakdownPayloadModelUsingLineItemDataSaveError,
  UpdateGlobalFactorsModelUsingLineItemData,
  UpdateSystemsBreakdownsModelUsingLineItemData,
  UpdateDrawingsBreakdownsModelUsingLineItemData,
  UpdateWbsBreakdownsModelUsingLineItemData,
  CreateEquipmentPayloadModelUsingLineItemData,
  CreateEquipmentPayloadModelUsingLineItemDataSaved,
  CreateEquipmentPayloadModelUsingLineItemDataSaveError,
  CreateGeneralExpensePayloadModelUsingLineItemData,
  CreateGeneralExpensePayloadModelUsingLineItemDataSaved,
  CreateGeneralExpensePayloadModelUsingLineItemDataSaveError,
  UpdateQuoteSubPayloadModelUsingLineItemData,
  CreateSubPayloadModelUsingLineItemDataSaved,
  CreateSubPayloadModelUsingLineItemDataSaveError,
  CreateLaborPayloadModelUsingLineItemData,
  CreateLaborPayloadModelUsingLineItemDataSaved,
  CreateLaborPayloadModelUsingLineItemDataSaveError,
  UpdateMaterialPricingModelUsingLineItemData,
  MaterialPricingUpdatedUsingLineItemData,
  CreateFinalPricingPayloadModelUsingLineItemDataSaveError,
  UpdateLaborPricingModelUsingLineItemData,
  LaborPricingUpdatedUsingLineItemData,
  UpdateRentalEquipmentPricingModelUsingLineItemData,
  RentalEquipmentUpdatedUsingLineItemData,
  UpdateGeneralExpensePricingModelUsingLineItemData,
  GeneralExpenseUpdatedUsingLineItemData,
  UpdateSubContractorsPricingModelUsingLineItemData,
  SubContractorUpdatedUsingLineItemData,
  UpdateTotalsUsingLineItemData,
  FinalPricingTotalsUpdatedUsingLineItemData,

  CreateLineItemPayload,
  CreateLineItemPayloadError
};
