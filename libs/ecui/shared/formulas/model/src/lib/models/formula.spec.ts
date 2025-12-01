import { Formula, FormulaDto, FormulaMetaData, FormulaResult } from './formula';
import { Variable, VariableValue } from './variable';
import { Guid } from 'guid-typescript';

describe('formula', () => {
  const formula = new FormulaDto();
  const variable1 = new Variable();
  const variable2 = new Variable();

  beforeEach(() => {
    variable1.name = 'Length';
    variable1.unit = 'ft';
    variable2.name = 'Width';
    variable2.unit = 'ft';

    formula.id = '1';
    formula.name = 'test';
    formula.variables = [variable1, variable2];
    formula.unit = 'sqft';
    formula.formulaDefinition = 'Length * Width + support1()';
  });

  it('should FormulaMetaData.fromDto', () => {
    let formulaMetaData = FormulaMetaData.fromDto(undefined);
    expect(formulaMetaData.variablesUsed.length).toBe(0);

    formulaMetaData = FormulaMetaData.fromDto('{ "variablesUsed": [] }' as unknown as FormulaMetaData);
    expect(formulaMetaData.variablesUsed.length).toBe(0);
  });

  it('should generateMetaData', () => {
    //console.log("FormulaTools generateMetaData");
    FormulaMetaData.generateMetaData(formula, undefined, []);
    let formulaMetaData = FormulaMetaData.fromDto(formula.formulaMetaData);
    expect(formulaMetaData.variablesUsed.indexOf('Length') >= 0).toBeTruthy();

    const formulaParent = new FormulaDto();
    formulaParent.formulaMetaData = formula.formulaMetaData;

    formula.formulaMetaData = new FormulaMetaData();
    FormulaMetaData.generateMetaData(formula, formulaParent, []);
    formulaMetaData = FormulaMetaData.fromDto(formula.formulaMetaData);
    expect(formulaMetaData.variablesUsed.indexOf('Length') >= 0).toBeTruthy();

    formula.formulaMetaData = new FormulaMetaData();
    FormulaMetaData.generateMetaData(formula, formulaParent, ["support1","support2"]);
    formulaMetaData = FormulaMetaData.fromDto(formula.formulaMetaData);
    expect(formulaMetaData.formulasUsed).toContain("support1");
  });

  it('should create formula', () => {
    const formula = new Formula();
    expect(formula).toBeTruthy();
    expect(formula.formulaDefinition).toBeFalsy();
  });

  it('should create formulaMetaData', () => {
    let formulaMetaData = new FormulaMetaData();
    expect(formulaMetaData).toBeTruthy();
    expect(formulaMetaData.hasDefinitionError).toBeFalsy();
    expect(formulaMetaData.isProcedure).toBeFalsy();
    expect(formulaMetaData.variablesUsed.length).toBe(0);
    expect(formulaMetaData.formulasUsed.length).toBe(0);
    expect(formulaMetaData.errors.length).toBe(0);

    formulaMetaData.hasDefinitionError = true;
    formulaMetaData.isProcedure = true;
    formulaMetaData.variablesUsed = ["one"];
    formulaMetaData.formulasUsed = ["two"];
    formulaMetaData.errors = ["three"];

    formulaMetaData = new FormulaMetaData(formulaMetaData);
    expect(formulaMetaData.hasDefinitionError).toBeTruthy();
    expect(formulaMetaData.isProcedure).toBeTruthy();
    expect(formulaMetaData.variablesUsed.length).toBe(1);
    expect(formulaMetaData.formulasUsed.length).toBe(1);
    expect(formulaMetaData.errors.length).toBe(1);

    const asString = JSON.stringify(formulaMetaData) as unknown as FormulaMetaData;

    formulaMetaData = new FormulaMetaData(asString);
    expect(formulaMetaData.hasDefinitionError).toBeTruthy();
    expect(formulaMetaData.isProcedure).toBeTruthy();
    expect(formulaMetaData.variablesUsed.length).toBe(1);
    expect(formulaMetaData.formulasUsed.length).toBe(1);
    expect(formulaMetaData.errors.length).toBe(1);    
  });

  it('should create fromDto toDto', () => {
    let formulaDto = new FormulaDto();
    formulaDto.name = 'hello';
    formulaDto.variables = [];

    const formula = Formula.fromDto(formulaDto);

    expect(formula.name).toBe('hello');

    formula.name = 'goodbye';
    formulaDto = Formula.toDto(formula);

    expect(formulaDto.name).toBe('goodbye');
  });

  it('should create formulResult', () => {
    let formulaResult = new FormulaResult(null, null, null, null);
    
    expect(formulaResult.id).toBe("");
    expect(formulaResult.name ).toBe("");
    expect(formulaResult.value ).toBe(0);
    expect(formulaResult.unit).toBe("");
  });

  it('should FormulaMetaData.toDto', () => {
    let formulaMetaDataDto = FormulaMetaData.toDto(undefined);

    expect(Array.isArray(formulaMetaDataDto.variablesUsed)).toBe(true);

    let formulaMetaDataDto2 = FormulaMetaData.toDto(new FormulaMetaData());

    expect(Array.isArray(formulaMetaDataDto2.variablesUsed)).toBe(true);
    expect(formulaMetaDataDto === formulaMetaDataDto2).toBe(false);
  });

  it('should getIconInfo', () => {
    let info = FormulaMetaData.getIconInfo('', new FormulaMetaData());

    expect(info.iconName).toBe('');
    expect(info.iconColor).toBe('');

    info = FormulaMetaData.getIconInfo('Wall Length', undefined);

    expect(info.iconName).toBe('');
    expect(info.iconColor).toBe('');

    let formulaMetaDataDefError = new FormulaMetaData();
    formulaMetaDataDefError.hasDefinitionError = true;
    info = FormulaMetaData.getIconInfo('Wall Length', formulaMetaDataDefError);

    expect(info.iconName).toBe('error');
    expect(info.iconColor).toBe('#CE3C44');

    formulaMetaDataDefError.hasDefinitionError = false;
    info = FormulaMetaData.getIconInfo('Wall Length', formulaMetaDataDefError);
    
    const formulaMetaData = new FormulaMetaData();
    formulaMetaData.hasDefinitionError = true;

    info = FormulaMetaData.getIconInfo('Wall Length', formulaMetaData);

    expect(info.iconName).toBe('error');
    expect(info.iconColor).toBe('#CE3C44');
  });

  it('should create FormulaResult', () => {
    const res = new FormulaResult();
    expect(res.id).toBe("");
    expect(res.name).toBe("");
    expect(res.unit).toBe("");
    expect(res.value).toBe(0);
  });

  it('should create VariableValue', () => {
    const res = new VariableValue("test", 5, "ft");
    expect(res.name).toBe("test");
    expect(res.unit).toBe("ft");
    expect(res.value).toBe(5);
  });

  it('should isSame FormulaMetaData', () => {
    const val1 = new FormulaMetaData();
    const val2 = new FormulaMetaData();
    val1.isProcedure = true;
    val2.isProcedure = true;
    val1.variablesUsed = [];
    val2.variablesUsed = [];
    val1.formulasUsed = [];
    val2.formulasUsed = [];    
    val1.errors = [];
    val2.errors = [];    

    expect(val1.isSame(val2)).toBe(true);

    val2.errors = [ "error"];
    expect(val1.isSame(val2)).toBe(false);
    
    val2.errors = [];
    val2.formulasUsed = [ "formula"];
    expect(val1.isSame(val2)).toBe(false);

    val2.formulasUsed = [];
    val2.variablesUsed = [ "variable"];
    expect(val1.isSame(val2)).toBe(false);

    val2.variablesUsed = [];
    val2.isProcedure = false;
    expect(val1.isSame(val2)).toBe(false);    
  });  

  it('should isAutoFormulaId', () => {
    let id = Formula.composeAutoFormulaId("ft");
    expect(Formula.isAutoFormulaId(id)).toBe(true);
    id = Guid.create().toString();
    expect(Formula.isAutoFormulaId(id)).toBe(false);
  });  
 
  it('should isAutoFormula', () => {
    const formula = new Formula();
    formula.id = Formula.composeAutoFormulaId("ft");
    
    expect(Formula.isAutoFormula(formula)).toBe(true);
  });  

  it('should composeAutoFormulaId', () => {
    const id = Formula.composeAutoFormulaId("ft");
    
    expect(id.startsWith(Formula.autoformulaIdPrefix)).toBe(true);
  }); 

});
