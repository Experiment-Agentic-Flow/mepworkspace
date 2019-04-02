
export interface GeneralExpensePayloadModel {
  id: string;
  estimateId: string;
  generalExpenseList: GeneralExpenseViewModel[];
  generalExpenseInitialCost: number;
  generalExpenseTotalCost: number;
}

export interface GeneralExpenseViewModel {
  id: string;
  estimateId: string;
  generalExpense: string;
  quantity: number;
  cost: number;
  initialTotal: number;
  tax: number;                    // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
  overhead: number;
  markup: number;
  adjustedTotal: number;
  delete: boolean;
}


export class NewGeneralExpenseViewModel implements GeneralExpenseViewModel {

  id: string;
  estimateId: string;
  generalExpense: string;
  quantity: number;
  cost: number;
  initialTotal: number;
  tax: number;                    // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
  overhead: number;
  markup: number;
  adjustedTotal: number;
  delete: boolean;

  constructor(generalExense: Partial<GeneralExpenseViewModel>) {
    Object.assign(this, generalExense);

  }
}