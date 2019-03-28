import { Action } from '@ngrx/store';
import { LaborTotals } from './models/laborTotals';
import { EquipmentPayloadModel } from './models/equipment';
import { GeneralExpensePayloadModel } from './models/generalExpense';
import { SubContractors } from './models/subContractors';
import { FinalPricing } from './models/finalPricing';

export enum CloseoutActionTypes {
  LoadAllLaborTotals = '[Closeout] Load All Labor Totals',
  AllLaborTotalsLoaded = '[Closeout] All Labor Totals Loaded',
  AllLaborTotalsLoadError = '[Closeout] All Labor Totals Load Error',
  LoadEquipment = '[Closeout] Load Equipment',
  EquipmentLoaded = '[Closeout] Equipment Loaded',
  EquipmentLoadError = '[Closeout] Equipment Load Error',
  CreateEquipmentPayloadModel = '[Closeout] Save Equipment',
  CreateEquipmentPayloadModelSaved = '[Closeout] Equipment Saved',
  CreateEquipmentPayloadModelSaveError = '[Closeout] Equipment Save Error',
  LoadGeneralExpense = '[Closeout] Load General Expense',
  GeneralExpenseLoaded = '[Closeout] General Expense Loaded',
  GeneralExpenseLoadError = '[Closeout] General Expense Load Error',
  CreateGeneralExpensePayloadModel = '[Closeout] Save General Expense',
  CreateGeneralExpensePayloadModelSaveError = '[Closeout] General Expense Saved',
  CreateGeneralExpensePayloadModelSaved = '[Closeout] General Expense Save Error',
  LoadSubContractors = '[Closeout] Load Sub-Contractors',
  SubContractorsLoaded = '[Closeout] Sub-Contractors Loaded',
  SubContractorsLoadError = '[Closeout] Sub-Contractors Load Error',
  LoadFinalPricing = '[Closeout] Load Final Pricing',
  FinalPricingLoaded = '[Closeout] Final Pricing Loaded',
  FinalPricingLoadError = '[Closeout] Final Pricing Load Error',
  CloseoutDataInitialized = '[Closeout] CloseoutDataInitialized',
  CloseoutDataInitializedError = "[Closeout] CloseoutDataInitializedError",
  InitCloseoutData = "[Closeout] InitCloseoutData"
}


export class LoadAllLaborTotals implements Action {
  readonly type = CloseoutActionTypes.LoadAllLaborTotals;
  constructor(public payload: string) { }
}

export class AllLaborTotalsLoaded implements Action {
  readonly type = CloseoutActionTypes.AllLaborTotalsLoaded;
  constructor(public payload: LaborTotals) { }
}

export class AllLaborTotalsLoadError implements Action {
  readonly type = CloseoutActionTypes.AllLaborTotalsLoadError;
  constructor(public payload: any) { }
}

//BEGIN EQUIPMENT
export class LoadEquipment implements Action {
  readonly type = CloseoutActionTypes.LoadEquipment;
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


export class LoadSubContractors implements Action {
  readonly type = CloseoutActionTypes.LoadSubContractors;
  constructor(public payload: string) { }
}

export class SubContractorsLoaded implements Action {
  readonly type = CloseoutActionTypes.SubContractorsLoaded;
  constructor(public payload: SubContractors[]) { }
}

export class SubContractorsLoadError implements Action {
  readonly type = CloseoutActionTypes.SubContractorsLoadError;
  constructor(public payload: any) { }
}

export class LoadFinalPricing implements Action {
  readonly type = CloseoutActionTypes.LoadFinalPricing;
  constructor(public payload: string) { }
}

export class FinalPricingLoaded implements Action {
  readonly type = CloseoutActionTypes.FinalPricingLoaded;
  constructor(public payload: FinalPricing) { }
}

export class FinalPricingLoadError implements Action {
  readonly type = CloseoutActionTypes.FinalPricingLoadError;
  constructor(public payload: any) { }
}

export class InitCloseoutData implements Action {
  readonly type = CloseoutActionTypes.InitCloseoutData;
  constructor(public payload: string) { }
}


export class CloseoutDataInitialized implements Action {
  readonly type = CloseoutActionTypes.CloseoutDataInitialized;
}

export class CloseoutDataInitializedError implements Action {
  readonly type = CloseoutActionTypes.CloseoutDataInitializedError;
  constructor(public payload: any) { }
}


export type CloseoutAction =
  LoadAllLaborTotals |
  AllLaborTotalsLoaded |
  AllLaborTotalsLoadError |

  LoadEquipment |
  EquipmentLoaded |
  EquipmentLoadError |

  CreateEquipmentPayloadModel |
  CreateEquipmentPayloadModelSaved |
  CreateEquipmentPayloadModelSaveError |


  LoadGeneralExpense |
  GeneralExpenseLoaded |
  GeneralExpenseLoadError |

  CreateGeneralExpensePayloadModel |
  CreateGeneralExpensePayloadModelSaveError |
  CreateGeneralExpensePayloadModelSaved |

  LoadSubContractors |
  SubContractorsLoaded |
  SubContractorsLoadError |

  LoadFinalPricing |
  FinalPricingLoaded |
  FinalPricingLoadError |
  
  InitCloseoutData |
  CloseoutDataInitialized |
  CloseoutDataInitializedError;


export const fromCloseoutActions = {
  LoadAllLaborTotals,
  AllLaborTotalsLoaded,
  AllLaborTotalsLoadError,

  LoadEquipment,
  EquipmentLoaded,
  EquipmentLoadError,

  CreateEquipmentPayloadModel,
  CreateEquipmentPayloadModelSaved,
  CreateEquipmentPayloadModelSaveError,

  LoadGeneralExpense,
  GeneralExpenseLoaded,
  GeneralExpenseLoadError,

  CreateGeneralExpensePayloadModel,
  CreateGeneralExpensePayloadModelSaveError,
  CreateGeneralExpensePayloadModelSaved,

  LoadSubContractors,
  SubContractorsLoaded,
  SubContractorsLoadError,

  LoadFinalPricing,
  FinalPricingLoaded,
  FinalPricingLoadError, 

  InitCloseoutData,
  CloseoutDataInitialized,
  CloseoutDataInitializedError
};
