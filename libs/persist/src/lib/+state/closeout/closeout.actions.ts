import { Action } from '@ngrx/store';
import { LaborTotals } from './models/laborTotals';
import { Equipment } from './models/equipment';
import { GeneralExpense } from './models/generalExpense';
import { SubContractors } from './models/subContractors';
import { FinalPricing } from './models/finalPricing';

export enum CloseoutActionTypes {
  LoadAllLaborTotals = '[Closeout] Load All Labor Totals',
  AllLaborTotalsLoaded = '[Closeout] All Labor Totals Loaded',
  AllLaborTotalsLoadError = '[Closeout] All Labor Totals Load Error',

  LoadEquipment = '[Closeout] Load Equipment',
  EquipmentLoaded = '[Closeout] Equipment Loaded',
  EquipmentLoadError = '[Closeout] Equipment Load Error',

  LoadGeneralExpenses = '[Closeout] Load General Expenses',
  GeneralExpensesLoaded = '[Closeout] General Expenses Loaded',
  GeneralExpensesLoadError = '[Closeout] General Expenses Load Error',

  LoadSubContractors = '[Closeout] Load Sub-Contractors',
  SubContractorsLoaded = '[Closeout] Sub-Contractors Loaded',
  SubContractorsLoadError = '[Closeout] Sub-Contractors Load Error',

  LoadFinalPricing = '[Closeout] Load Final Pricing',
  FinalPricingLoaded = '[Closeout] Final Pricing Loaded',
  FinalPricingLoadError = '[Closeout] Final Pricing Load Error'
}


export class LoadAllLaborTotals implements Action {
  readonly type = CloseoutActionTypes.LoadAllLaborTotals;
  constructor(public payload: string) {}
}

export class AllLaborTotalsLoaded implements Action {
  readonly type = CloseoutActionTypes.AllLaborTotalsLoaded;
  constructor(public payload: LaborTotals) {}
}

export class AllLaborTotalsLoadError implements Action {
  readonly type = CloseoutActionTypes.AllLaborTotalsLoadError;
  constructor(public payload: any) {}
}



export class LoadEquipment implements Action {
  readonly type = CloseoutActionTypes.LoadEquipment;
  constructor(public payload: string) {}
}

export class EquipmentLoaded implements Action {
  readonly type = CloseoutActionTypes.EquipmentLoaded;
  constructor(public payload: Equipment[]) {}
}

export class EquipmentLoadError implements Action {
  readonly type = CloseoutActionTypes.EquipmentLoadError;
  constructor(public payload: any) {}
}



export class LoadGeneralExpenses implements Action {
  readonly type = CloseoutActionTypes.LoadGeneralExpenses;
  constructor(public payload: string) {}
}

export class GeneralExpensesLoaded implements Action {
  readonly type = CloseoutActionTypes.GeneralExpensesLoaded;
  constructor(public payload: GeneralExpense[]) {}
}

export class GeneralExpensesLoadError implements Action {
  readonly type = CloseoutActionTypes.GeneralExpensesLoadError;
  constructor(public payload: any) {}
}



export class LoadSubContractors implements Action {
  readonly type = CloseoutActionTypes.LoadSubContractors;
  constructor(public payload: string) {}
}

export class SubContractorsLoaded implements Action {
  readonly type = CloseoutActionTypes.SubContractorsLoaded;
  constructor(public payload: SubContractors[]) {}
}

export class SubContractorsLoadError implements Action {
  readonly type = CloseoutActionTypes.SubContractorsLoadError;
  constructor(public payload: any) {}
}



export class LoadFinalPricing implements Action {
  readonly type = CloseoutActionTypes.LoadFinalPricing;
  constructor(public payload: string) {}
}

export class FinalPricingLoaded implements Action {
  readonly type = CloseoutActionTypes.FinalPricingLoaded;
  constructor(public payload: FinalPricing) {}
}

export class FinalPricingLoadError implements Action {
  readonly type = CloseoutActionTypes.FinalPricingLoadError;
  constructor(public payload: any) {}
}




export type CloseoutAction =
LoadAllLaborTotals |
AllLaborTotalsLoaded |
AllLaborTotalsLoadError |
LoadEquipment |
EquipmentLoaded |
EquipmentLoadError |
LoadGeneralExpenses |
GeneralExpensesLoaded |
GeneralExpensesLoadError |
LoadSubContractors |
SubContractorsLoaded |
SubContractorsLoadError |
LoadFinalPricing |
FinalPricingLoaded |
FinalPricingLoadError
;

export const fromCloseoutActions = {
  LoadAllLaborTotals,
  AllLaborTotalsLoaded,
  AllLaborTotalsLoadError,

  LoadEquipment,
  EquipmentLoaded,
  EquipmentLoadError,

  LoadGeneralExpenses,
  GeneralExpensesLoaded,
  GeneralExpensesLoadError,

  LoadSubContractors,
  SubContractorsLoaded,
  SubContractorsLoadError,

  LoadFinalPricing,
  FinalPricingLoaded,
  FinalPricingLoadError
};
