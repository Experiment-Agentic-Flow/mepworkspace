import { Action } from '@ngrx/store';
import { LaborPayloadModel } from './models/labor';
import { EquipmentPayloadModel } from './models/equipment';
import { GeneralExpensePayloadModel } from './models/generalExpense';
import { SubContractors } from './models/subContractors';
import { FinalPricing } from './models/finalPricing';

export enum CloseoutActionTypes {
  LoadLabor = '[Closeout] Load Labor',
  LaborLoaded = '[Closeout] All Labor Totals Loaded',
  LaborLoadError = '[Closeout] All Labor Totals Load Error',


  CreateLaborPayloadModel = '[Closeout] Save Labor',
  CreateLaborPayloadModelSaved = '[Closeout] Labor Saved',
  CreateLaborPayloadModelSaveError = '[Closeout] Labor Save Error',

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

//BEGIN LABOR
export class LoadLabor implements Action {
  readonly type = CloseoutActionTypes.LoadLabor; 
}

export class LaborLoaded implements Action {
  readonly type = CloseoutActionTypes.LaborLoaded;
  constructor(public payload: LaborPayloadModel) { }
}

export class LaborLoadError implements Action {
  readonly type = CloseoutActionTypes.LaborLoadError;
  constructor(public payload: any) { }
}

export class CreateLaborPayloadModel implements Action {
  readonly type = CloseoutActionTypes.CreateLaborPayloadModel;
  constructor(public payload:LaborPayloadModel) { }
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
  LoadLabor |
  LaborLoaded |
  LaborLoadError |

  
  CreateLaborPayloadModel |
  CreateLaborPayloadModelSaved |
  CreateLaborPayloadModelSaveError |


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
  LoadLabor,
  LaborLoaded,
  LaborLoadError,

  CreateLaborPayloadModel,
  CreateLaborPayloadModelSaved,
  CreateLaborPayloadModelSaveError,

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
