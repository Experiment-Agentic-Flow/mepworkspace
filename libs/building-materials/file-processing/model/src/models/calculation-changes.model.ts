export interface PrimaryKeyChange {
  previousPrimaryKeys: string[] | null;
  newPrimaryKey: string[];
}

export interface MappingChange {
  sourceField: string;
  previousTargetFields: string[] | null;
  newTargetFields: string[];
}

export interface CalculationChanges {
  targetField: string;
  previousFormula: string | null;
  newFormula: string;
}

export interface CalculationChangesResponse {
  hasChanges: boolean;
  fileId: string;
  primaryKeyChanges: PrimaryKeyChange[];
  mappingChanges: MappingChange[];
  calculationChanges: CalculationChanges[];
}
