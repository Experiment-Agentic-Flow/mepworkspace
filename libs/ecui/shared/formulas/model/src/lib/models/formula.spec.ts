import { AssemblyMember, AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Formula, FormulaDto, FormulaMetaData, FormulaResult } from './formula';
import { Variable, VariableValue } from './variable';
import { Guid } from 'guid-typescript';

describe('formula', () => {
  const formula = new FormulaDto();
  const variable1 = new Variable();
  const variable2 = new Variable();
  const assembly = new AssemblyDto();
  const assemblyMember = new AssemblyMember();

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

    assembly.id = '2';
    assembly.description = 'Text Assembly';
    assembly.variables = [variable1, variable2];
    assembly.unit = 'ft';
    assembly.formulaDefinition = 'Length + Width';

    assemblyMember.id = '3';
    assemblyMember.description = 'Text Assembly';
    assemblyMember.unit = 'ft';
    assemblyMember.formulaDefinition = 'Width + supportFormulaTest()';
    assembly.members = [assemblyMember];
  });

  it('should generateMetaData', () => {
    //console.log("FormulaTools generateMetaData");
    FormulaMetaData.generateMetaData(formula, undefined, []);
    let formulaMetaData = new FormulaMetaData(formula.formulaMetaData);
    expect(formulaMetaData.variablesUsed.indexOf('Length') >= 0).toBeTruthy();

    const formulaParent = new FormulaDto();
    formulaParent.formulaMetaData = formula.formulaMetaData;

    formula.formulaMetaData = '';
    FormulaMetaData.generateMetaData(formula, formulaParent, []);
    formulaMetaData = new FormulaMetaData(formula.formulaMetaData);
    expect(formulaMetaData.variablesUsed.indexOf('Length') >= 0).toBeTruthy();

    formula.formulaMetaData = '';
    FormulaMetaData.generateMetaData(formula, formulaParent, ["support1","support2"]);
    formulaMetaData = new FormulaMetaData(formula.formulaMetaData);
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

    formulaMetaData = new FormulaMetaData('{ }');
    expect(formulaMetaData).toBeTruthy();
    expect(formulaMetaData.hasDefinitionError).toBeFalsy();

    formulaMetaData = new FormulaMetaData(' { "variablesUsed": [] }');
    expect(formulaMetaData.variablesUsed.length).toBe(0);

    formulaMetaData = new FormulaMetaData(' { "formulasUsed": [] }');
    expect(formulaMetaData.formulasUsed.length).toBe(0);

    formulaMetaData = new FormulaMetaData(' { "errors": [] }');
    expect(formulaMetaData.errors.length).toBe(0);

    formulaMetaData = new FormulaMetaData(' { "isProcedure": true }');
    expect(formulaMetaData.isProcedure).toBe(true);

    formulaMetaData = new FormulaMetaData(' { "hasDefinitionError": true }');
    expect(formulaMetaData.hasDefinitionError).toBe(true);

    formulaMetaData = new FormulaMetaData(formulaMetaData);
    expect(formulaMetaData.hasDefinitionError).toBe(true);
  });

  it('should create fromDto toDto', () => {
    let formulaDto = new FormulaDto();
    formulaDto.name = 'hello';

    const formula = Formula.fromDto(formulaDto);

    expect(formula.name).toBe('hello');

    formula.name = 'goodbye';
    formulaDto = Formula.toDto(formula);

    expect(formulaDto.name).toBe('goodbye');
  });

  it('should check cleanup code in fromDto', () => {
    let formulaDto = new FormulaDto();
    let variable = new Variable();
    formulaDto.variables = [variable];
    
    variable["default"] = 1;
    variable["updateVariable"] = 1;
    variable["variableType"] = 1;

    Formula.fromDto(formulaDto);

    expect(variable.initialValue).toBe(1);
    expect(variable["default"]).toBeUndefined();
    expect(variable["updateVariable"]).toBeUndefined();
    expect(variable["variableType"]).toBeUndefined();
  });

  it('should create formulResult', () => {
    let formulaResult = new FormulaResult(null, null, null, null);
    
    expect(formulaResult.id).toBe("");
    expect(formulaResult.name ).toBe("");
    expect(formulaResult.value ).toBe(0);
    expect(formulaResult.unit).toBe("");
  });

  it('should getIconInfo', () => {
    let info = FormulaMetaData.getIconInfo('', '');

    expect(info.iconName).toBe('');
    expect(info.iconColor).toBe('');

    info = FormulaMetaData.getIconInfo('Wall Length', '');

    expect(info.iconName).toBe('');
    expect(info.iconColor).toBe('');

    info = FormulaMetaData.getIconInfo('Wall Length', '{ "hasDefinitionError": true }');

    expect(info.iconName).toBe('error');
    expect(info.iconColor).toBe('#CE3C44');

    info = FormulaMetaData.getIconInfo('Wall Length', '{ "hasDefinitionError": false }');
    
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
