// this is a minimal Pass model with no dependencies to business logic classes
// It should be used for inter library communication

import { PassValueModel } from "./pass-value.model";

export interface PassModel {
  passNumber: number;
  formulaId: string;
  type: string;
  remark: string;
  values: PassValueModel[];
  result: PassValueModel;
}

