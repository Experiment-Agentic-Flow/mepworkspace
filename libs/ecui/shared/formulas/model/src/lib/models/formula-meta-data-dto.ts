export class FormulaMetaDataDto {
  isProcedure: boolean;
  hasDefinitionError: boolean;
  variablesUsed: string[];
  formulasUsed: string[];
  errors: string[];
}
