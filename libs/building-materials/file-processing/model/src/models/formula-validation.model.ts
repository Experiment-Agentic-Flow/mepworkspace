export interface FormulaValidationRequest {
  formula: string;
  sourceFields: string[];
}

export interface FormulaValidationResponse {
  isValid: boolean;
  errorMessage: string | null;
}
