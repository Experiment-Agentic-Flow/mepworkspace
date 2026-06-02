export class FormulaEngineItem {
  formulaName: string;
  properties: { [key: string]: (boolean | number | string | Date | object); }; // may need subproperties
}
