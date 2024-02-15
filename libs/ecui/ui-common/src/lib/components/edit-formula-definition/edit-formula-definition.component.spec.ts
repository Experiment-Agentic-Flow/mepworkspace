import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormulaMetaData, Variable } from '@hcworkspace/ecui/shared/formulas/model';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { AssembliesFacade, CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { UnitOfMeasureAndMetadata, UnitRepository, UnitType } from '@hcworkspace/ecui/shared/units/data-access';
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { UnitBase, UnitDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/estimates/feature';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { CompiledFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { of } from 'rxjs';
import { SuggestionSelection, UnitSearchType } from '../autoComplete/search-providers';

import { EditFormulaDefinitionComponent } from './edit-formula-definition.component';
import { KeyboardEventKey } from '../common/keyboard';
import { AutoCompleteComponent } from '../autoComplete/auto-complete.component';
import { InputLabelComponent } from '../input-label/input-label.component';
import { TextInputComponent } from '../textinput/textinput.component';
import { TextInputErrorComponent } from '../textinput/text-input-error/textinput-error.component';

describe('EditFormulaDefinitionComponent', () => {
  let component: EditFormulaDefinitionComponent;
  let fixture: ComponentFixture<EditFormulaDefinitionComponent>;
  const units = new UnitOfMeasureAndMetadata();
  let unit: UnitDto;
  const unitType1 = new UnitType();
  const unitType2 = new UnitType();

  unitType1.id = '1';
  unitType1.typeName = 'Area';
  unitType2.id = '2';
  unitType2.typeName = 'Length';
  units.unitType = [unitType1, unitType2];

  units.uom = new Array<UnitDto>();
  unit = new UnitDto();
  unit.code = 'sqft';
  unit.unitTypeId = '1';
  units.uom.push(unit);
  unit = new UnitDto();
  unit.code = 'sqyd';
  unit.unitTypeId = '1';
  units.uom.push(unit);
  unit = new UnitDto();
  unit.code = 'meter';
  unit.unitTypeId = '2';
  units.uom.push(unit);
  const unitsFromUnitRepository = units.uom.map(
    dto => new UnitWithCode(dto.code, UnitBase.createUnitBase(dto, units.unitType))
  );

  //   const unitsFacadeStub = <any>{
  //     get allUnitOfMeasureAndMetadata$() {
  //       return of(units);
  //     },
  //     loadAllUnitOfMeasureAndMetadata() {}
  //   };

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of(unitsFromUnitRepository);
    }
  };

  const assembliesFacadeStub = <any>{
    addAssembly: (value: any) => {},
    createdAssembly: () => {},
    updateAssembly(id: string) {
      return of([]);
    },
    get updatedAssembly$() {
      return of(undefined);
    }
  };

  const formulaEngineManagerStub = <any>{
    validateFormula(formula: any) {
      return of([new CompiledFormulaResult()]);
    }
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [EditFormulaDefinitionComponent, AutoCompleteComponent, InputLabelComponent, TextInputComponent, TextInputErrorComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        //{ provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: FormulaEngineManager, useFactory: () => formulaEngineManagerStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditFormulaDefinitionComponent);
    component = fixture.componentInstance;
    // component.assembly = new Assembly();
    // component.assembly.id = "1234";
    component.variables = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  /*
  it('should variableChangesRequireValidate', () => {
      let needValidate = false;
      let variable1 = new Variable();
      variable1.id = "var1";
      variable1.name = "Var 1";
      variable1.unit = "sqft";
      let variable2 = new Variable();
      variable2.id = "var2";
      variable2.name = "Var 2";
      variable2.unit = "sqyd";
      let variable3 = new Variable();
      variable3.id = "var3";
      variable3.name = "Var 3";
      variable3.unit = "meter";
      let variable4 = new Variable();
      variable4.id = "var4";
      variable4.name = "Var 4";
      variable4.unit = "meter";


      let variable1C = Variable.clone(variable1);
      let variable2C = Variable.clone(variable2);
      let variable3C = Variable.clone(variable3);

      component.copyOfVariables = [variable1C, variable2C, variable3C];
      component.formulaMetaData = new FormulaMetaData();
      component.formulaMetaData.variablesUsed = ["Var 1", "Var 2"];
      component.formulaDefinitionLogic.setInitialValue("Var 1 * Var 2");

      // added a variable
      needValidate = component.variableChangesRequireValidate([variable1, variable2, variable3, variable4], component.copyOfVariables);
      expect(needValidate).toBe(false);

      // added a variable
      component.formulaMetaData.hasDefinitionError = true;
      needValidate = component.variableChangesRequireValidate([variable1, variable2, variable3, variable4], component.copyOfVariables);
      expect(needValidate).toBe(true); // if in an error state and added a variable, run validate (the add might fix the problem)

      component.formulaMetaData.hasDefinitionError = false;

      // remove a variable that is used
      needValidate = component.variableChangesRequireValidate([variable1, variable3], component.copyOfVariables);
      expect(needValidate).toBe(true);

      // remove a variable that is not used
      needValidate = component.variableChangesRequireValidate([variable1, variable2], component.copyOfVariables);
      expect(needValidate).toBe(false);

      // change a name of a variable that is not used
      variable3.name = "Var 333";
      needValidate = component.variableChangesRequireValidate([variable1, variable2, variable3], component.copyOfVariables);
      expect(needValidate).toBe(false);

      //restore
      variable3.name = "Var 3";

      // change a name of a variable that is used
      variable2.name = "Var 222";
      needValidate = component.variableChangesRequireValidate([variable1, variable2, variable3], component.copyOfVariables);
      expect(needValidate).toBe(true);


      //restore
      variable2.name = "Var 2";

      // change a unit to a same type
      variable2.unit = "sqft";
      needValidate = component.variableChangesRequireValidate([variable1, variable2, variable3], component.copyOfVariables);
      expect(needValidate).toBe(false);

      // change a unit to a diff type
      variable2.unit = "meter";
      needValidate = component.variableChangesRequireValidate([variable1, variable2, variable3], component.copyOfVariables);
      expect(needValidate).toBe(true);

  });
*/

  // it('should setAssembly on undefined', () => {
  //   component.variables = undefined;
  //   component.assembly = undefined;
  //   fixture.detectChanges();
  //   expect(component.variables).toBeFalsy();
  // });

  // it('should update the formula field', () => {
  //   let definition = 'l * b';
  //   //component.formula = 'l * b';
  //   component.formulaDefinitionLogic.value = definition;
  //   component.onDefinitionChangeComplete();
  //   expect(component.formulaToValidate.formulaDefinition).toBe(definition);

  //   let result = new CompiledFormulaResult();

  //   component.processValidateResult(result);
  //   expect(component.assembly.formulaDefinition).toBe(definition);
  // });

  it('onUnitSelected', () => {
    const u1 = new UnitDto();
    u1.name = 'sqft';
    u1.code =  'sqft';
    const u2 = new UnitDto();
    u1.name = 'm2';
    u2.code =  'm2';

    const selection = new SuggestionSelection();
    const v = new UnitDto();
    v.name = 'sqft';
    v.code =  'sqft';

    selection.suggestion = new UnitSearchType(v, undefined);
    component.onUnitSelected(selection);

    selection.suggestion = new UnitSearchType(v, v.code);
    component.unitSearchProvider.setItems([u1, u2]);
    component.onUnitSelected(selection);
    expect(component.unitLogic.hasError).toBeFalsy();

    component.unitLogic.value = 'sqft';
    component.onUnitSelected(selection);
    expect(component.unitLogic.value).toBe('sqft');
  });

  it('onUnitEntered', () => {
    const u1 = new UnitDto();
    u1.code =  'sqft';
    const u2 = new UnitDto();
    u2.code =  'm2';
    component.unitSearchProvider.setItems([u1, u2]);
    component.unitLogic.value = '';
    component.onUnitEntered();

    component.unitLogic.value = 'cm';
    component.onUnitEntered();

    component.unitLogic.value = 'sqft';
    component.onUnitEntered();
    expect(component.unitLogic.hasError).toBeFalsy();

    component.unitLogic.value = 'aaa';
    component.onUnitEntered();
    expect(component.unitLogic.hasError).toBeTruthy();
  });

  // it('else part', () => {
  //   component.unitLogic.value = undefined;
  //   component.onUnitEntered = undefined;
  //   component.formulaDefinitionLogic.value = undefined;
  //   component.updateAssemblyUnitAndFormula();

  //   // component.onChannge('test');
  //   // expect(component.unitLogic.value).toBe(undefined);
  // });

  xit('ngInit unitrepository', () => {
    //const spy = spyOnProperty(unitRepositoryStub, 'getUnits').and.returnValue(of([]));
    //component.ngOnInit()
    //expect(spy).toHaveBeenCalled();
  });

  // it('setAssembly data', ()=> {
  //   let assembly = new Assembly();
  //   assembly.id = '1';
  //   assembly.code = '1';
  //   let assemblyMember = new AssemblyMember();
  //   let assemblyMembers = [];
  //   assemblyMember.description = 'test';
  //   assemblyMember.formulaDefinition = 'sqft * 2';
  //   assemblyMember.memberType = AssemblyMemberType.Item;
  //   //assemblyMember.memberTypeName = 'item';
  //   assemblyMembers.push(assemblyMember);
  //   assembly.members = assemblyMembers;

  //   component.setAssembly = assembly;
  //   expect(component.assembly).toBeDefined();
  // });

  it('get tooltip', () => {
    component.unitLogic.value = 'sqft';
    expect(component.toolTipFormulaUnitLogic).toEqual('sqft');
  });

  it('get extractAndReplaceVariable', () => {
    const formulaDefinitionLogic = new TextInputLogic();
    const variables = [new Variable('id1', 'test1', 'ft'), new Variable('id2', 'test2', 'ft')];
    formulaDefinitionLogic.setInitialValue('abc $1 def3 b');

    let newPos = component.extractAndReplaceVariable(formulaDefinitionLogic, variables, 99);
    expect(newPos).toEqual(-1);

    newPos = component.extractAndReplaceVariable(formulaDefinitionLogic, variables, -1);
    expect(newPos).toEqual(-1);

    newPos = component.extractAndReplaceVariable(formulaDefinitionLogic, variables, 1);
    expect(newPos).toEqual(-1);

    newPos = component.extractAndReplaceVariable(formulaDefinitionLogic, variables, 11);
    expect(newPos).toEqual(-1);

    newPos = component.extractAndReplaceVariable(formulaDefinitionLogic, variables, 7);
    expect(newPos).toEqual(7 - '$1'.length + variables[0].name.length);
  });

  it('should onDefinitionFocusOut', () => {
    spyOn(component.onChanges, 'emit');

    component.formulaDefinition = '';
    component.formulaDefinitionLogic.setInitialValue('');
    component.onDefinitionFocusOut();

    expect(component.onChanges.emit).toHaveBeenCalledTimes(0);
  });

  it('should onDefinitionFocusOut 2', () => {
    spyOn(component.onChanges, 'emit');

    component.formulaDefinition = 'hello';
    component.formulaDefinitionLogic.setInitialValue('hello violet');
    component.onDefinitionFocusOut();

    expect(component.onChanges.emit).toHaveBeenCalled();
  });

  it('should  check for NonDigit Character Key', () => {
    let result: boolean;
    let eventDown = new KeyboardEvent('keydown', { key: 'ArrowUp' });
    result = component.isNonDigitCharacterKey(eventDown);
    expect(result).toBe(false);

    eventDown = new KeyboardEvent('keydown', { key: '2' });
    result = component.isNonDigitCharacterKey(eventDown);
    expect(result).toBe(false);

    eventDown = new KeyboardEvent('keydown', { key: 'A', ctrlKey: true });
    result = component.isNonDigitCharacterKey(eventDown);
    expect(result).toBe(false);

    eventDown = new KeyboardEvent('keydown', { key: 'A', altKey: true });
    result = component.isNonDigitCharacterKey(eventDown);
    expect(result).toBe(false);

    eventDown = new KeyboardEvent('keydown', { key: 'A' });
    result = component.isNonDigitCharacterKey(eventDown);
    expect(result).toBe(true);
  });

  it('get element id', () => {
    component.setId = '1@formulaID';
    expect(component.id).toBe('1');
    expect(component.elementID).toBe('1@formulaID');

    component.setId = '1';
    expect(component.id).toBe('1');
    expect(component.elementID).toBe('1');
  });

  it('set component values', () => {
    component.setDefinition = undefined;

    component.setDefinition = 'X + Y';
    expect(component.formulaDefinitionLogic.value).toEqual('X + Y');

    component.setUnit = undefined;

    component.setUnit = 'sqft';
    expect(component.unitLogic.value).toEqual('sqft');

    const formulaMetadata = new FormulaMetaData('');
    component.setMetaData = formulaMetadata;
    expect(component.errorMessage).toEqual('');

    formulaMetadata.errors = ['error'];
    component.setMetaData = formulaMetadata;
    expect(component.errorMessage).toEqual('error');

    component.setVariables = undefined;

    const variable1 = new Variable();
    variable1.id = 'var1';
    variable1.name = 'Var 1';
    variable1.unit = 'sqft';
    component.setVariables = [variable1];
    expect(component.variables.length).toEqual(1);
  });

  it('on dropdown Focus',()=>{
    const spy = spyOn(component.onSelect,'emit');
    const reloadSuggestionsSpy = spyOn(component.unitSearchProvider,'reloadSuggestions');
    component.onFocusDefinition();
    expect(spy).toHaveBeenCalled();
    expect(reloadSuggestionsSpy).toHaveBeenCalled();

    component.onFocusUnit();
  });

  it('set Caret Position for the input',()=>{
    const input = document.createElement('input') as HTMLInputElement;
    input.selectionStart = undefined;
    input.selectionEnd = undefined;

    expect(component.getCaretPosition(input)).toEqual({start: 0, end: 0});
    component.setCaretPosition(input,1,2);
    expect(input.selectionStart).toEqual(0);
  });

  it('on Definition Key down',()=>{
    component.formulaDefinitionLogic.setInitialValue('test');
    expect(component.onDefinitionKeydown({key: "A"} as KeyboardEvent)).toBeTruthy();
    expect(component.onDefinitionKeydown({key: KeyboardEventKey.ArrowLeft} as KeyboardEvent)).toBeTruthy();

  });

  it('on unit Change',()=>{

    component.unit = 'unit';
    component.unitChanged('unit');

    component.unit = '';
    const spy = spyOn(component.onChanges,'emit');
    component.unitChanged('test');

    expect(spy).toHaveBeenCalled();
  })

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
