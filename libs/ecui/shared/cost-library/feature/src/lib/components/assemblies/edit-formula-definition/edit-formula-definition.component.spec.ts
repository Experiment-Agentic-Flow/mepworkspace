import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FormulaMetaData, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { AssembliesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { UnitOfMeasureAndMetadata, UnitRepository, UnitType } from '@hcworkspace/ecui/shared/units/data-access';
import {
  AutoCompleteComponent,
  InputLabelComponent,
  KeyboardEventKey,
  SuggestionSelection,
  TextInputComponent,
  TextInputErrorComponent,
  TextInputLogic,
  UnitSearchType,
} from '@hcworkspace/ecui/ui-common';
import { UnitBase, UnitDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { CompiledFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { of } from 'rxjs';

import { EditFormulaDefinitionComponent } from './edit-formula-definition.component';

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
    (dto) => new UnitWithCode(dto.code, UnitBase.createUnitBase(dto, units.unitType))
  );

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of(unitsFromUnitRepository);
    },
  };

  const assembliesFacadeStub = <any>{
    addAssembly: (value: any) => {},
    createdAssembly: () => {},
    updateAssembly(id: string) {
      return of([]);
    },
    get updatedAssembly$() {
      return of(undefined);
    },
  };

  const formulaEngineManagerStub = <any>{
    validateFormula(formula: any) {
      return of([new CompiledFormulaResult()]);
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EditFormulaDefinitionComponent,
        AutoCompleteComponent,
        TextInputErrorComponent,
        InputLabelComponent,
        TextInputComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: FormulaEngineManager, useFactory: () => formulaEngineManagerStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditFormulaDefinitionComponent);
    component = fixture.componentInstance;

    component.variables = [];
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('setId', () => {
    it('should split the element id and set id to the prefix when a suffix is provided', () => {
      component.setId = '1@formulaID';
      expect(component.id).toBe('1');
      expect(component.elementID).toBe('1@formulaID');
    });

    it('should set both id and elementID to the same value when no suffix is provided', () => {
      component.setId = '1';
      expect(component.id).toBe('1');
      expect(component.elementID).toBe('1');
    });
  });

  describe('setDefinition', () => {
    it('should trim and update the formula definition logic when a definition is provided', () => {
      component.setDefinition = 'X + Y';
      expect(component.formulaDefinitionLogic.value).toEqual('X + Y');
    });
  });

  describe('setUnit', () => {
    it('should trim and update the unit logic when a unit is provided', () => {
      component.setUnit = undefined;

      component.setUnit = 'sqft';
      expect(component.unitLogic.value).toEqual('sqft');
    });
  });

  describe('setMetaData', () => {
    it('should update the error message when metadata errors are present', () => {
      const formulaMetadata = new FormulaMetaData();
      component.setMetaData = formulaMetadata;
      expect(component.errorMessage).toEqual('');

      formulaMetadata.errors = ['error'];
      component.setMetaData = formulaMetadata;
      expect(component.errorMessage).toEqual('error');
    });
  });

  describe('setVariables', () => {
    it('should clone variables when variables are provided', () => {
      component.setVariables = undefined;

      const variable1 = new Variable();
      variable1.id = 'var1';
      variable1.name = 'Var 1';
      variable1.unit = 'sqft';
      component.setVariables = [variable1];
      expect(component.variables.length).toEqual(1);
      expect(component.variables[0].id).toEqual('var1');
      expect(component.variables[0].name).toEqual('Var 1');
      expect(component.variables[0].unit).toEqual('sqft');
      expect(component.variables[0]).not.toBe(variable1);
    });
  });

  describe('toolTipFormulaUnitLogic', () => {
    it('should return the current unit value when a unit exists', () => {
      component.unitLogic.value = 'sqft';
      expect(component.toolTipFormulaUnitLogic).toEqual('sqft');
    });
  });

  describe('extractAndReplaceVariable', () => {
    it('should replace the variable reference when the caret is on a variable token', () => {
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
  });

  describe('onDefinitionFocusOut', () => {
    it('should not emit changes when the definition is unchanged', () => {
      jest.spyOn(component.onChanges, 'emit');

      component.formulaDefinition = '';
      component.formulaDefinitionLogic.setInitialValue('');
      component.onDefinitionFocusOut();

      expect(component.onChanges.emit).toHaveBeenCalledTimes(0);
    });

    it('should emit changes with updated definition when the definition changes', () => {
      jest.spyOn(component.onChanges, 'emit');

      component.formulaDefinition = 'hello';
      component.formulaDefinitionLogic.setInitialValue('hello violet');
      component.onDefinitionFocusOut();

      expect(component.onChanges.emit).toHaveBeenCalledWith(
        expect.objectContaining({ formulaDefinition: 'hello violet' })
      );
    });

    it('should emit an empty definition and skip caret logic when there is no element', () => {
      component.formulaDefinitionLogic = new TextInputLogic(); // no value -> newDefinition is ""
      component.formulaDefinition = 'x'; // different, so `changed` is true
      component.definitionElement = undefined as any; // the `if (this.definitionElement)` guard is false
      const spy = jest.spyOn(component.onChanges, 'emit');

      component.onDefinitionFocusOut();

      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ formulaDefinition: '' }));
    });
  });

  describe('isNonDigitCharacterKey', () => {
    it('should return true for non-digit character keys', () => {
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
  });

  describe('onUnitSelected', () => {
    it('should update the unit logic when a suggestion is selected', () => {
      const u1 = new UnitDto();
      u1.name = 'sqft';
      u1.code = 'sqft';
      const u2 = new UnitDto();
      u1.name = 'm2';
      u2.code = 'm2';

      const selection = new SuggestionSelection();
      const v = new UnitDto();
      v.name = 'sqft';
      v.code = 'sqft';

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
  });

  describe('onUnitEntered', () => {
    it('should validate entered units when a value is provided', () => {
      const u1 = new UnitDto();
      u1.code = 'sqft';
      const u2 = new UnitDto();
      u2.code = 'm2';
      component.unitSearchProvider.setItems([u1, u2]);
      component.unitLogic.value = '';
      component.onUnitEntered();

      component.unitLogic.value = 'cm';
      component.onUnitEntered();
      expect(component.unitLogic.hasError).toBeTruthy();

      component.unitLogic.value = 'sqft';
      component.onUnitEntered();
      expect(component.unitLogic.hasError).toBeFalsy();

      component.unitLogic.value = 'aaa';
      component.onUnitEntered();
      expect(component.unitLogic.hasError).toBeTruthy();
    });
  });

  describe('onFocusDefinition', () => {
    it('should emit and reload suggestions when the definition gains focus', () => {
      const spy = jest.spyOn(component.onSelect, 'emit');
      const reloadSuggestionsSpy = jest.spyOn(component.unitSearchProvider, 'reloadSuggestions');
      component.onFocusDefinition();
      expect(spy).toHaveBeenCalled();
      expect(reloadSuggestionsSpy).toHaveBeenCalled();
    });
  });

  describe('onDefinitionKeydown', () => {
    it('should return true for handled keydown events', () => {
      // COVERAGE_ONLY
      component.formulaDefinitionLogic.setInitialValue('test');
      expect(component.onDefinitionKeydown({ key: 'A' } as KeyboardEvent)).toBeTruthy();
      expect(component.onDefinitionKeydown({ key: KeyboardEventKey.ArrowLeft } as KeyboardEvent)).toBeTruthy();
    });

    it('should extract/replace the variable and reposition the caret on a non-digit key', () => {
      jest.useFakeTimers();
      component.definitionElement = {} as HTMLInputElement;
      jest.spyOn(component, 'getCaretPosition').mockReturnValue({ start: 3, end: 3 });
      const extractSpy = jest.spyOn(component, 'extractAndReplaceVariable').mockReturnValue(5);
      const setCaretSpy = jest.spyOn(component as any, 'setCaretPosition').mockImplementation(() => undefined);

      component.onDefinitionKeydown({ key: 'A' } as KeyboardEvent);
      jest.runAllTimers();

      expect(extractSpy).toHaveBeenCalled();
      expect(setCaretSpy).toHaveBeenCalledWith(component.definitionElement, 5, 5);
      jest.useRealTimers();
    });

    it('should not reposition the caret when no variable is replaced', () => {
      jest.useFakeTimers();
      component.definitionElement = {} as HTMLInputElement;
      jest.spyOn(component, 'getCaretPosition').mockReturnValue({ start: 3, end: 3 });
      jest.spyOn(component, 'extractAndReplaceVariable').mockReturnValue(-1); // newPos < 0 -> inner setTimeout skipped
      const setCaretSpy = jest.spyOn(component as any, 'setCaretPosition').mockImplementation(() => undefined);

      component.onDefinitionKeydown({ key: 'A' } as KeyboardEvent);
      jest.runAllTimers();

      expect(setCaretSpy).not.toHaveBeenCalled();
      jest.useRealTimers();
    });
  });

  describe('set_definitionRowCount', () => {
    it('should store a truthy row count as its string form', () => {
      component.set_definitionRowCount = 7;
      expect(component.definitionRowCount).toBe('7');
    });

    it('should ignore a falsy row count', () => {
      component.definitionRowCount = '5';
      component.set_definitionRowCount = 0;
      expect(component.definitionRowCount).toBe('5');
    });
  });

  describe('onDefinitionFocusOut with caret at end of definition', () => {
    it('should extract/replace the trailing variable when the caret is at the end', () => {
      component.formulaDefinitionLogic.setInitialValue('abc');
      component.formulaDefinition = 'different';
      component.definitionElement = {} as HTMLInputElement;
      jest.spyOn(component, 'getCaretPosition').mockReturnValue({ start: 3, end: 3 });
      const extractSpy = jest.spyOn(component, 'extractAndReplaceVariable').mockReturnValue(3);

      component.onDefinitionFocusOut();

      expect(extractSpy).toHaveBeenCalled();
    });
  });

  describe('unitChanged', () => {
    it('should not emit changes when the unit value has not changed', () => {
      component.unit = 'unit';
      const spy = jest.spyOn(component.onChanges, 'emit');
      component.unitChanged('unit');
      expect(spy).not.toHaveBeenCalled();
    });

    it('should emit changes when the unit value changes', () => {
      component.unit = '';
      const spy = jest.spyOn(component.onChanges, 'emit');
      component.unitChanged('test');
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('getCaretPosition', () => {
    it('should update the caret position helpers when an input selection is missing', () => {
      const input = document.createElement('input') as HTMLInputElement;
      input.selectionStart = undefined;
      input.selectionEnd = undefined;

      expect(component.getCaretPosition(input)).toEqual({ start: 0, end: 0 });
      component.setCaretPosition(input, 1, 2);
      expect(input.selectionStart).toEqual(0);
    });

    it('should fall back to 0 when selectionStart is null', () => {
      expect(component.getCaretPosition({ selectionStart: null } as any)).toEqual({ start: 0, end: 0 });
    });
  });

  describe('general', () => {
    it('should update multiple form values when their inputs change', () => {
      component.setDefinition = undefined;
      expect(component.formulaDefinition).toEqual('');

      component.setDefinition = 'X + Y';
      expect(component.formulaDefinitionLogic.value).toEqual('X + Y');
      expect(component.formulaDefinition).toEqual('X + Y');

      component.setUnit = undefined;
      expect(component.unit).toEqual('');

      component.setUnit = 'sqft';
      expect(component.unitLogic.value).toEqual('sqft');
      expect(component.unit).toEqual('sqft');

      const formulaMetadata = new FormulaMetaData();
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
      expect(component.variables[0].name).toEqual('Var 1');
    });
  });

  describe('onFocusUnit', () => {
    it('should not throw', () => {
      expect(() => component.onFocusUnit()).not.toThrow();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
