import { AssemblyMember, AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Formula, FormulaDto, FormulaMetaData, FormulaResult } from './formula';
import { Variable, VariableValue } from './variable';
import { VariableChoice } from './variableChoice';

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
    formula.formulaDefinition = 'Length * Width';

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

    formula.formulaMetaData = '';
    FormulaMetaData.generateMetaData(formula, formula, []);
    formulaMetaData = new FormulaMetaData(formula.formulaMetaData);
    expect(formulaMetaData.variablesUsed.indexOf('Length') >= 0).toBeTruthy();
  });

  it('should create formula', () => {
    const formula = new Formula();
    expect(formula).toBeTruthy();
    expect(formula.formulaDefinition).toBeFalsy();
  });

  it('should check static methods on variable', () => {
    const variable = new Variable();
    expect(variable).toBeTruthy();

    variable.name = 'hello';
    let variable2 = Variable.clone(variable);

    expect(variable2.name).toBe('hello');

    const variableChoice = new VariableChoice();
    variableChoice.name = 'one';

    variable.choices = [variableChoice];

    variable2 = Variable.clone(variable);
    expect(variable2.choices.length).toBe(1);

    let has: boolean;

    has = Variable.hasMinimum(undefined);
    expect(has).toBe(false);

    has = Variable.hasMaximum(undefined);
    expect(has).toBe(false);

    variable.maximum = undefined;
    variable.minimum = undefined;

    has = Variable.hasMinimum(variable);
    expect(has).toBe(false);

    has = Variable.hasMaximum(variable);
    expect(has).toBe(false);

    variable.minimum = 0;
    variable.maximum = 1;

    has = Variable.hasMinimum(variable);
    expect(has).toBe(true);

    has = Variable.hasMaximum(variable);
    expect(has).toBe(true);

    let vv = new VariableValue("name", 2, "unit", "vname", "dId", "aId");
    vv = Variable.toVariableValue(variable);
    expect(vv.name).toBe(variable.name);    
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
});
