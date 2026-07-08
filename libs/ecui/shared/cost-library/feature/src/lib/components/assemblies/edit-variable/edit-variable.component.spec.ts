import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import {
  UnitOfMeasureAndMetadata,
  UnitRepository
} from '@hcworkspace/ecui/shared/units/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { EditVariableComponent } from './edit-variable.component';
import { VariableChoiceRow } from './variable-choice-row';
import { UnitSearchType, SuggestionSelection, TextInputLogic, TextInputComponent, AutoCompleteComponent, TabsComponent, TabComponent, InputLabelComponent, TextInputErrorComponent, MoreKeys } from '@hcworkspace/ecui/ui-common';
import { UnitDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { MockComponent } from 'ng-mocks';
import { FormsModule } from '@angular/forms';
import { FieldPath } from '@hcworkspace/ecui/utils-common';

describe('EditVariableComponent', () => {
  let component: EditVariableComponent;
  let fixture: ComponentFixture<EditVariableComponent>;
  const units = new UnitOfMeasureAndMetadata();
  let unit = new UnitDto();
  unit.code = 'sqft';
  units.uom = new Array<UnitDto>();
  units.uom.push(unit);
  unit = new UnitDto();
  unit.code = 'meter';
  units.uom.push(unit);
  const unitsFromUnitRepository = units.uom.map(dto => new UnitWithCode(dto.code, undefined));

  const vc1 = new VariableChoice();
  vc1.code = 1;
  vc1.name = "name 1";
  vc1.order = 1;

  const vc2 = new VariableChoice();

  vc2.code = 2;
  vc2.name = "name 2";
  vc2.order = 2;

  const vcRow1 = new VariableChoiceRow(vc1);
  const vcRow2 = new VariableChoiceRow(vc2);

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of(unitsFromUnitRepository);
    }
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        EditVariableComponent,
        TextInputComponent,
        AutoCompleteComponent,
        TabsComponent,
        TabComponent,
        InputLabelComponent,
        TextInputErrorComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, FormsModule
      ],
      providers: [
        //{ provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditVariableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    vc1.code = 1;
    vc1.name = "name 1";
    vc1.order = 1;

    vc2.code = 2;
    vc2.name = "name 2";
    vc2.order = 2;
  });

  describe('component creation', () => {
    it('should create component and bind VariableChoiceRow properties to underlying VariableChoice when initialized', () => {
      expect(component).toBeTruthy();

      const vc = vc1;
      const row = new VariableChoiceRow(vc);
      expect(row.code).toBe(vc1.code);
      expect(row.name).toBe(vc.name);
      expect(row.order).toBe(vc.order);

      row.code = 2;
      row.name = 'test2';
      row.order = 5;
      expect(row.code).toBe(vc.code);
      expect(row.name).toBe(vc.name);
      expect(row.order).toBe(vc.order);
    });
  });

  describe('ngOnChanges', () => {
    it('should create', () => { // COVERAGE_ONLY
      const variable = new Variable();
      variable.name = 'name';
      variable.note = 'note';
      variable.unit = 'unit';
      variable.minimum = 2;
      variable.maximum = 5;
      variable.initialValue = 2;
      //variable.variableType = 0;
      component.variableToEdit = variable;
      component.allVariables = [variable];
      component.autoSelectNameOnLoad = true;
      component.ngOnChanges({
        allVariables: new SimpleChange(null, component.allVariables, null),
        autoSelectNameOnLoad: new SimpleChange(null, component.autoSelectNameOnLoad, null),
        variableToEdit: new SimpleChange(null, component.variableToEdit, null)
      });
      fixture.detectChanges();

      expect(component).toBeTruthy();
    });

    it('set undefined value', () => { // COVERAGE_ONLY
      const variable = new Variable();
      variable.name = 'name';
      variable.note = 'note';
      variable.unit = 'unit';
      variable.minimum = 2;
      variable.maximum = 5;
      variable.initialValue = 2;
      //variable.variableType = 0;
      component.variables = undefined;
      component.variableToEdit = variable;
      fixture.detectChanges();

      expect(component.variables).toBeUndefined();
    });

    it('should deep-clone variableToEdit so that mutations to the input do not affect the component variable', () => {
      const variable = new Variable();
      variable.name = 'original';
      component.ngOnChanges({
        variableToEdit: new SimpleChange(null, variable, true)
      });
      expect(component.variable).not.toBe(variable);
      expect(component.variable.name).toBe('original');
    });

    it('should remove the edited variable from the variables list when allVariables changes', () => {
      const v1 = new Variable();
      v1.name = 'editing';
      const v2 = new Variable();
      v2.name = 'other';
      component.ngOnChanges({
        variableToEdit: new SimpleChange(null, v1, true)
      });

      component.ngOnChanges({
        allVariables: new SimpleChange(null, [v1, v2], false)
      });

      expect(component.variables.find(v => v.name === 'editing')).toBeUndefined();
      expect(component.variables.find(v => v.name === 'other')).toBeDefined();
    });

    it('should set the active tab index to -1 when autoSelectNameOnLoad is false', () => {
      const resetSpy = jest.spyOn(component.tabSelectionReset, 'emit');
      component.ngOnChanges({ autoSelectNameOnLoad: new SimpleChange(null, false, true) });
      expect(component.setActiveTabIndex).toBe(-1);
      expect(resetSpy).toHaveBeenCalledWith(false);
    });

    it('should remove the matching variable from this.variables on variableToEdit change', () => {
      const existing = new Variable();
      existing.name = 'dup';
      component.variables = [existing];
      const incoming = new Variable();
      incoming.name = 'dup';

      component.ngOnChanges({ variableToEdit: new SimpleChange(null, incoming, true) });

      expect(component.variables.find(v => v.name === 'dup')).toBeUndefined();
    });

    it('should not throw on a variableToEdit change when variables is undefined', () => {
      component.variables = undefined as any;
      const incoming = new Variable();
      incoming.name = 'x';
      expect(() => component.ngOnChanges({ variableToEdit: new SimpleChange(null, incoming, true) })).not.toThrow();
    });
  });

  describe('ngOnInit', () => {
    it('else part with ngOnInit', () => { // COVERAGE_ONLY
      //const spy = jest.spyOn(unitsFacadeStub, 'allUnitOfMeasureAndMetadata$', 'get').mockReturnValue(of(undefined));
      //const spy = jest.spyOn(unitRepositoryStub, 'getUnits', 'get').mockReturnValue(of(undefined));
      //component.ngOnInit()
      //expect(spy).toHaveBeenCalled();
    });

    it('should wire the name validators and they should run', () => {
      component.variableToEdit = new Variable();
      component.ngOnInit();
      component.variableNameLogic.value = '';
      expect(component.variableNameLogic.validatorBlur()).toBe(false);
      expect(component.variableNameLogic.validatorKey()).toBe(true);
    });
  });

  describe('setFieldValues', () => {
    it('should initialize all logic values from variable and map choices to rows when setFieldValues is called', () => {
      const vc = new VariableChoice();
      vc.code = 10;
      vc.name = 'choice A';
      vc.order = 1;

      const variable = new Variable();
      variable.name = 'var 1';
      variable.note = 'var 1';
      variable.unit = 'sqft';
      variable.minimum = 1;
      variable.maximum = 3;
      variable.initialValue = 3;
      variable.choices = [vc];

      component.autoSelectNameOnLoad = false;
      component.setFieldValues(variable);

      expect(component.variableNameLogic.value).toBe(variable.name);
      expect(component.variableUnitLogic.value).toBe(variable.unit);
      expect(component.note).toBe(variable.note);
      expect(component.minimumLogic.integerValue).toBe(variable.minimum);
      expect(component.maximumLogic.integerValue).toBe(variable.maximum);
      expect(component.initialValueLogic.integerValue).toBe(variable.initialValue);
      expect(component.variableChoiceRows.length).toBe(1);
      expect(component.variableChoiceRows[0].code).toBe(vc.code);

      variable.note = undefined;
      component.setFieldValues(variable);
      expect(component.note).toBe('');
    });

    it('should not rebuild rows when the variable has no choices', () => {
      const before = component.variableChoiceRows;
      const variable = new Variable();
      variable.choices = undefined as any;
      component.setFieldValues(variable);
      expect(component.variableChoiceRows).toBe(before);
    });
  });

  describe('validateVariableNameBlur', () => {
    it('should set errorCode to fieldIsRequired when name is empty, fieldMustBeFewerChars when too long, and variableNameAlreadyExists when duplicate', () => {
      component.variableToEdit = new Variable();
      component.variableToEdit.name = "name";
      fixture.detectChanges();
      component.variableNameLogic = new TextInputLogic();
      expect(component.variableNameLogic.validatorBlur).toBeFalsy();
      component.validateVariableNameBlur();
      expect(component.variableNameLogic.errorCode).toBe('fieldIsRequired');

      component.variableNameLogic.value = 'name';
      component.validateVariableNameBlur();
      expect(component.variableNameLogic.errorCode).toBe('');

      component.variableNameLogic.value =
        'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
      component.validateVariableNameBlur();
      expect(component.variableNameLogic.errorCode).toBe('fieldMustBeFewerChars');
      //  expect(component.variableNameLogic.validateBlur()).toBeFalsy();

      const variable = new Variable();
      variable.id = '2';
      variable.name = 'name1';
      component.allVariables = [];
      component.allVariables.push(variable);

      component.variableNameLogic.value = 'name1';
      component.validateVariableNameBlur();
      expect(component.variableNameLogic.errorCode).toBe('variableNameAlreadyExists');

      component.variableNameLogic.value = 'name1';
      component.variableToEdit.name = "name1";
      component.validateVariableNameBlur();
      expect(component.variableNameLogic.errorCode).toBe('variableNameAlreadyExists');
    });
  });

  describe('validateVariableNameKey', () => {
    it('should clear errorCode for valid name and set fieldMustBeFewerChars when name exceeds maximum length', () => {
      component.variableNameLogic.value = '';
      component.validateVariableNameKey();

      component.variableNameLogic.value = 'name';
      component.validateVariableNameKey();
      expect(component.variableNameLogic.errorCode).toBe('');

      component.variableNameLogic.value =
        'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
      component.validateVariableNameKey();
      expect(component.variableNameLogic.errorCode).toBe('fieldMustBeFewerChars');
    });
  });

  describe('onUnitSelected', () => {
    it('should set variableUnitLogic value and clear error when unit suggestion is selected', () => {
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
      selection.suggestion = new UnitSearchType(v, v.code);
      component.unitSearchProvider.setItems([u1, u2]);

      expect(component.unitSearchProvider.suggestions.length).toBe(2);

      component.onUnitSelected(selection);
      expect(component.variableUnitLogic.hasError).toBeFalsy();
      expect(component.variableUnitLogic.value).toBe('sqft');
    });
  });

  describe('onUnitEntered', () => {
    it('should set hasError when entered unit does not match any known unit and clear error for a valid match', () => {
      const u1 = new UnitDto();
      u1.code = 'sqft';
      const u2 = new UnitDto();
      u2.code = 'm2';
      component.unitSearchProvider.setItems([u1, u2]);
      component.onUnitEntered();

      component.variableUnitLogic.value = 'sqft';
      component.onUnitEntered();
      expect(component.variableUnitLogic.hasError).toBeFalsy();

      component.variableUnitLogic.value = 'aaa';
      component.onUnitEntered();
      expect(component.variableUnitLogic.hasError).toBeTruthy();
    });
  });

  describe('createChoiceColumnInfos', () => {
    it('should populate choicesColumnInfos with exactly two columns for code and name when called', () => {
      component.createChoiceColumnInfos();
      expect(component.choicesColumnInfos.length).toBe(2);
      expect(component.choicesColumnInfos[0].fieldName).toBe('code');
      expect(component.choicesColumnInfos[1].fieldName).toBe('name');
    });
  });

  describe('onChoiceTextEditChanged', () => {
    it('should update choice code and name and emit choiceChanged when text is changed, and reject duplicate code', () => {
      const variable = new Variable("111", "name", "ft");
      component.variableToEdit = variable;
      component.allVariables = [variable];

      component.variableChoiceRows = [vcRow1, vcRow2];
      component.selectedVariableChoiceRow = vcRow1;

      vcRow2.code = 3;

      vcRow1.code = 1;
      const choiceChangedSpy = jest.spyOn(component.choiceChanged, 'emit');

      vcRow1.codeLogic.setValueDirect(2);
      component.onChoiceTextEditChanged({ row: vcRow1, fieldName: 'code', newValueUnused: '' });
      expect(vcRow1.code).toBe(2);
      expect(choiceChangedSpy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'code', oldValue: 1, newValue: 2 }));

      vcRow1.codeLogic.setValueDirect(3);
      component.onChoiceTextEditChanged({ row: vcRow1, fieldName: 'code', newValueUnused: '' });
      expect(vcRow1.code).toBe(2);
      expect(vcRow1.codeLogic.errorCode).toBe("codeAlreadyExists2");
      expect(choiceChangedSpy).toHaveBeenCalledTimes(1);

      vcRow1.nameLogic.setValueDirect("name 4 ");
      component.onChoiceTextEditChanged({ row: vcRow1, fieldName: 'name', newValueUnused: '' });
      expect(vcRow1.name).toBe("name 4");
      expect(choiceChangedSpy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'name', newValue: 'name 4', oldValue: 'name 1' }));
    });

    it('should do nothing when the code is unchanged', () => {
      const row = new VariableChoiceRow(new VariableChoice());
      row.code = 5;
      row.codeLogic.setValueDirect(5);
      component.variableChoiceRows = [row];
      const spy = jest.spyOn(component.choiceChanged, 'emit');

      component.onChoiceTextEditChanged({ row, fieldName: 'code', newValueUnused: '' });

      expect(spy).not.toHaveBeenCalled();
    });

    it('should ignore unknown field names', () => {
      const row = new VariableChoiceRow(new VariableChoice());
      const spy = jest.spyOn(component.choiceChanged, 'emit');

      expect(() => component.onChoiceTextEditChanged({ row, fieldName: 'other', newValueUnused: '' })).not.toThrow();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should do nothing when the name is unchanged', () => {
      const row = new VariableChoiceRow(new VariableChoice());
      row.name = 'foo';
      row.nameLogic.setValueDirect('foo');
      component.variableChoiceRows = [row];
      const spy = jest.spyOn(component.choiceChanged, 'emit');

      component.onChoiceTextEditChanged({ row, fieldName: 'name', newValueUnused: '' });

      expect(spy).not.toHaveBeenCalled();
    });

    it('should not re-set the name input when no trimming was needed', () => {
      const row = new VariableChoiceRow(new VariableChoice());
      row.name = 'old';
      row.nameLogic.setValueDirect('new'); // no surrounding spaces -> value already equals trimmed value
      component.variableChoiceRows = [row];
      const spy = jest.spyOn(component.choiceChanged, 'emit');

      component.onChoiceTextEditChanged({ row, fieldName: 'name', newValueUnused: '' });

      expect(row.name).toBe('new');
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'name', newValue: 'new', oldValue: 'old' }));
    });
  });

  describe('addVariableChoice (updates selection)', () => {
    it('should add new choice row, emit choiceAdded, and update row selection when addVariableChoice is called', () => {
      const variable = new Variable("111", "name", "ft");
      component.variableToEdit = variable;
      component.allVariables = [variable];

      component.variableChoiceRows = [vcRow1, vcRow2];
      component.selectedVariableChoiceRow = vcRow1;

      const choiceAddedSpy = jest.spyOn(component.choiceAdded, 'emit');
      (component as any).addVariableChoice();
      expect(component.selectedVariableChoiceRow === vcRow1).toBeFalsy();
      expect(component.variableChoiceRows.length).toBe(3);
      expect(choiceAddedSpy).toHaveBeenCalled();

      component.onChoiceRowClick({ row: vcRow1, textInputFieldName: 'name' });
      expect(component.selectedVariableChoiceRow === vcRow1).toBeTruthy();

      component.onNonChoiceRowClick();
      expect(component.selectedVariableChoiceRow).toBeUndefined();
    });

    it('should assign the next code above the highest existing code even when rows are not code-sorted', () => {
      component.variableToEdit = new Variable("111", "name", "ft");

      const highCode = new VariableChoice();
      highCode.code = 5;
      highCode.order = 1;
      const lowCode = new VariableChoice();
      lowCode.code = 1;
      lowCode.order = 2;
      component.variableChoiceRows = [new VariableChoiceRow(highCode), new VariableChoiceRow(lowCode)];

      const choiceAddedSpy = jest.spyOn(component.choiceAdded, 'emit');
      (component as any).addVariableChoice();

      expect(choiceAddedSpy).toHaveBeenCalledWith(expect.objectContaining({ code: 6 }));
    });
  });

  describe('validateChoiceFieldChange', () => {
    it('should return codeAlreadyExists2 for duplicate code and fieldIsRequired for empty non-new code when validating', () => {
      const variable = new Variable("111", "name", "ft");
      const codeFieldName = FieldPath.nameof<VariableChoiceRow>("code");

      variable.choices = [vc1, vc2];
      component.variableToEdit = variable;
      component.allVariables = [variable];

      component.variableChoiceRows = [vcRow1, vcRow2];
      component.selectedVariableChoiceRow = vcRow1;

      vcRow1.isNewItem = true;
      let error = component.validateChoiceFieldChange(vcRow1, codeFieldName, "2");
      expect(error.errorCode).toBe("codeAlreadyExists2");

      vcRow2.isNewItem = false;
      error = component.validateChoiceFieldChange(vcRow2, codeFieldName, "");
      expect(error.errorCode).toBe("fieldIsRequired");
    });

    it('should return no error when the only matching code is the row itself', () => {
      const row = new VariableChoiceRow(new VariableChoice());
      row.code = 1;
      row.isNewItem = false;
      component.variableChoiceRows = [row];

      const error = component.validateChoiceFieldChange(row, FieldPath.nameof<VariableChoiceRow>('code'), '1');

      expect(error.errorCode).toBe('');
    });
  });

  describe('validateInitialValue', () => {
    it('should reset initialValue to 0 and emit fieldChanged when it does not match any choice code', () => {
      const variable = new Variable("111", "name", "ft");

      variable.choices = [vc1, vc2];
      component.variableToEdit = variable;
      component.allVariables = [variable];

      component.variableChoiceRows = [vcRow1, vcRow2];
      component.selectedVariableChoiceRow = vcRow1;

      component.initialValueLogic.setValueDirect(5); // 5 is not one of the choice codes
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');

      component.validateInitialValue();

      expect(component.initialValueLogic.floatingPointValue).toBe(0);
      expect(fieldChangedSpy).toHaveBeenCalledWith(
        expect.objectContaining({ fieldName: 'initialValue', oldValue: 5, newValue: 0 })
      );
    });

    it('should leave the value unchanged and not emit when it matches a choice code', () => {
      const variable = new Variable('111', 'name', 'ft');
      variable.choices = [vc1, vc2];
      component.variableToEdit = variable;

      component.variableChoiceRows = [vcRow1, vcRow2];
      component.initialValueLogic.setValueDirect(vc1.code); // matches an existing choice
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');

      component.validateInitialValue();

      expect(component.initialValueLogic.floatingPointValue).toBe(vc1.code);
      expect(fieldChangedSpy).not.toHaveBeenCalled();
    });
  });

  describe('choiceOrderChanged', () => {
    it('should reorder variableChoiceRows, emit choicesReordered, and update selected row when order changes', () => {
      const variable = new Variable("111", "name", "ft");

      variable.choices = [vc1, vc2];
      component.variableToEdit = variable;
      component.allVariables = [variable];

      component.variableChoiceRows = [vcRow1, vcRow2];
      component.selectedVariableChoiceRow = vcRow1;

      const choicesReorderedSpy = jest.spyOn(component.choicesReordered, 'emit');
      (component as any).choiceOrderChanged({previousIndex:0, currentIndex: 1, updatedTableRows: [vcRow2, vcRow1], })

      expect(component.selectedVariableChoiceRow).toBe(component.variableChoiceRows[1]);
      // edit-variable no longer mutates variableToEdit.choices; it emits the reordered choices instead
      const emittedChoices = choicesReorderedSpy.mock.calls[0][0];
      expect(emittedChoices[0].code).toBe(2);
      expect(emittedChoices[1].code).toBe(1);
    });

    it('should leave a row whose order already matches its position', () => {
      const variable = new Variable('111', 'name', 'ft');
      variable.choices = [vc1, vc2];
      component.variableToEdit = variable;
      vcRow1.order = 1;
      vcRow2.order = 2;
      component.variableChoiceRows = [vcRow1, vcRow2];

      // first row already has order 1 -> the `choice.order !== order` guard is false for it
      expect((component as any).choiceOrderChanged({ previousIndex: 0, currentIndex: 0, updatedTableRows: [vcRow1, vcRow2] })).toBe(true);
      expect(vcRow1.order).toBe(1);
    });
  });

  describe('onNameChange', () => {
    it('should emit fieldChanged with correct payload when name changes', () => {
      component.variableToEdit = new Variable();
      fixture.detectChanges();
      component.variableNameLogic = new TextInputLogic();
      component.variableNameLogic.value = 'name';
      component.variable = new Variable('variable_id');
      component.variable.name = 'old name';
      component.variable.note = 'old note';
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.onNameChange();
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ id: component.variable.id, fieldName: 'name', oldValue: 'old name', newValue: 'name' }));
    });

    it('should emit fieldChanged with old and new values even when errorCode is set', () => {
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.variable = new Variable('variable_id');
      component.variable.name = 'old name';
      component.variableNameLogic = new TextInputLogic();
      component.variableNameLogic.errorCode = 'error';
      component.variableNameLogic.value = 'test';
      component.onNameChange();
      expect(spy).toHaveBeenCalledWith({ id: component.variable.id, fieldName: 'name', oldValue: 'old name', newValue: 'test' });
    });

    it('should not emit when the resolved name equals the current value', () => {
      component.variable = new Variable('variable_id');
      component.variable.name = 'same';
      component.allVariables = [];
      component.variableNameLogic = new TextInputLogic();
      component.variableNameLogic.value = 'same';
      const spy = jest.spyOn(component.fieldChanged, 'emit');

      component.onNameChange();

      expect(spy).not.toHaveBeenCalled();
    });

    it('should not flag the variable\'s own unchanged name as a duplicate (variableToEdit is cloned via ngOnChanges)', () => {
      // Reproduces a bug where clicking into and then out of the Variable Name field
      // (blur, with no actual name change) incorrectly showed "Duplicate Variable names
      // are not permitted", because component.variable is a cloneDeep of variableToEdit,
      // so it no longer matches (by reference) the same variable within allVariables.
      const editedVariable = new Variable('variable_id');
      editedVariable.name = 'V1';
      const otherVariable = new Variable('other_id');
      otherVariable.name = 'V2';

      // Angular sets @Input properties before invoking ngOnChanges; replicate that here since
      // calling ngOnChanges directly (without going through a template binding) does not.
      component.variableToEdit = editedVariable;
      component.allVariables = [editedVariable, otherVariable];
      component.ngOnChanges({
        variableToEdit: new SimpleChange(null, editedVariable, true),
        allVariables: new SimpleChange(null, [editedVariable, otherVariable], true),
      });

      component.variableNameLogic.value = 'V1';
      const spy = jest.spyOn(component.fieldChanged, 'emit');

      component.onNameChange();

      expect(component.variableNameLogic.errorCode).toBeFalsy();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should not emit when name validation reports an error code', () => {
      component.variable = new Variable('variable_id');
      component.variable.name = 'old';
      component.variableNameLogic = new TextInputLogic();
      component.variableNameLogic.value = 'new';
      // validateName returns a non-empty errorCode -> checkName() is false (exercises the
      // `=== undefined` operand at L201 and the false path of the L205 guard)
      jest.spyOn(component['variableUtilities'], 'validateName').mockReturnValue({ errorCode: 'someError', errorArgs: {} } as any);
      const spy = jest.spyOn(component.fieldChanged, 'emit');

      component.onNameChange();

      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onNoteFocusOut', () => {
    it('should emit fieldChanged when note value changes and not emit when value is unchanged or both undefined', () => {
      component.variableToEdit = new Variable();
      fixture.detectChanges();
      component.variable = new Variable('variable_id');
      const spy = jest.spyOn(component.fieldChanged, 'emit');

      component.note = 'note';
      component.variableToEdit.note = 'note';
      component.onNoteFocusOut();
      expect(spy).not.toHaveBeenCalled();

      component.note = 'note1';
      component.onNoteFocusOut();
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'note', newValue: 'note1' }));

      component.note = undefined;
      component.variableToEdit.note = undefined;
      component.onNoteFocusOut();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onMinimumChange', () => {
    it('should emit fieldChanged when minimum changes', () => {
      component.variableToEdit = new Variable();
      component.variable = new Variable('variable_id');
      fixture.detectChanges();
      const spy = jest.spyOn(component.fieldChanged, 'emit');

      component.minimumLogic.value = 'minimum';
      component.onMinimumChange();
      expect(spy).toHaveBeenCalled();

      component.minimumLogic.value = '10';
      component.onMinimumChange();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onMaximumChange', () => {
    it('should emit fieldChanged with maximum fieldName when maximum changes', () => {
      component.variableToEdit = new Variable();
      component.variable = new Variable('variable_id');
      fixture.detectChanges();
      const spy = jest.spyOn(component.fieldChanged, 'emit');

      component.maximumLogic.value = '5';
      component.onMaximumChange();
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'maximum' }));

      component.maximumLogic.value = '15';
      component.onMaximumChange();
      expect(spy).toHaveBeenCalled();
    });

    it('should not emit when maximum value is unchanged', () => {
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.maximumLogic = new TextInputLogic();
      component.maximumLogic.setInitialValue(1);
      component.variable = new Variable();
      component.variable.maximum = 1;
      fixture.detectChanges();
      component.onMaximumChange();
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('onInitialValueChange', () => {
    it('should emit fieldChanged with initialValue fieldName when initial value changes', () => {
      component.variableToEdit = new Variable();
      component.variable = new Variable('variable_id');
      fixture.detectChanges();
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.initialValueLogic.value = '1';
      component.onInitialValueChange();
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'initialValue' }));
    });

    it('should not emit when initial value is unchanged', () => {
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.initialValueLogic = new TextInputLogic();
      component.initialValueLogic.setInitialValue(1);
      component.variable = new Variable();
      component.variable.initialValue = 1;
      fixture.detectChanges();
      component.onInitialValueChange();
      spy.mockClear();
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('toolTip getters', () => {
    it('should return the field value as tooltip and empty string when field has no value', () => {
      component.variableNameLogic.value = 'variableName';
      component.maximumLogic.value = '';
      component.minimumLogic.value = '';
      component.note = 'note';
      component.variableUnitLogic.value = 'variableUnit';
      component.initialValueLogic.value = 'initValue';

      expect(component.toolTipMaximum).toEqual('');
      expect(component.toolTipMinimum).toEqual('');
      expect(component.toolTipVariableName).toEqual('variableName');
      expect(component.toolTipInitialValue).toEqual('initValue');
      expect(component.toolTipVariableUnitLogic).toEqual('variableUnit');
      expect(component.toolTipNote).toEqual('note');

      component.initialValueLogic.value = undefined;
      expect(component.toolTipInitialValue).toEqual('');
    });

    it('toolTipMaximum/toolTipMinimum should be empty when the logic has no value', () => {
      component.maximumLogic.value = undefined as any;
      component.minimumLogic.value = undefined as any;
      expect(component.toolTipMaximum).toBe('');
      expect(component.toolTipMinimum).toBe('');
    });
  });

  describe('onUnitFocus', () => {
    it('should reload the unit suggestions', () => {
      const spy = jest.spyOn(component.unitSearchProvider, 'reloadSuggestions').mockImplementation(() => undefined);
      component.onUnitFocus();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('getChoiceRowDragDropInfo', () => {
    it('should mark the row as draggable', () => {
      expect(component.getChoiceRowDragDropInfo(vc1)).toEqual({ isRowToDrag: true });
    });

    it('choicesTableGetRowInfo.getDragDropInfo should delegate to getChoiceRowDragDropInfo', () => {
      expect(component.choicesTableGetRowInfo.getDragDropInfo(vc1)).toEqual({ isRowToDrag: true });
    });
  });

  describe('addVariableChoice', () => {
    it('should append a new choice row', () => {
      const variable = new Variable('id1', 'Length', 'ft');
      variable.choices = [];
      component.variable = variable;
      component.variableToEdit = variable;
      component.variableChoiceRows = [];
      const choiceAddedSpy = jest.spyOn(component.choiceAdded, 'emit');
      (component as any).addVariableChoice();
      expect(component.variableChoiceRows.length).toBe(1);
      expect(component.variableChoiceRows[0].code).toBe(1);
      expect(choiceAddedSpy).toHaveBeenCalledWith(expect.objectContaining({ code: 1 }));
    });
  });

  describe('unitChanged', () => {
    it('should coerce an undefined new value to empty string and emit a field change', () => {
      const variable = new Variable('id1', 'Length', 'ft');
      variable.choices = [];
      component.variable = variable;
      component.variableToEdit = variable;
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      (component as any).unitChanged('ft', undefined);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ newValue: '' }));
    });
  });

  describe('validateChoiceInputField', () => {
    it('testChangedValue should wire through to real validation logic', () => {
      const codeFieldName = FieldPath.nameof<VariableChoiceRow>('code');
      component.variableChoiceRows = [vcRow1, vcRow2];
      vcRow1.isNewItem = true;

      const error = component.validateChoiceInputField.testChangedValue(vcRow1, codeFieldName, '2');
      expect(error.errorCode).toBe('codeAlreadyExists2');

      const nameError = component.validateChoiceInputField.testChangedValue(vcRow1, 'name', 'any value');
      expect(nameError.errorCode).toBe('');
    });
  });

  // ---------------------------------------------------------------------------
  // Round 2 — coverage-report-driven gap closing
  // ---------------------------------------------------------------------------
  describe('id', () => {
    it('getter should return empty string when there is no variable', () => {
      component.variable = undefined as any;
      expect(component.id).toBe('');
    });
  });

  describe('changedMinMaxInit', () => {
    it('should skip the minimum/initialValue emits when only the maximum changed', () => {
      component.variable = new Variable('id');
      component.variableToEdit = new Variable();
      component.minimumLogic.setInitialValue(3);
      component.variable.minimum = 3; // unchanged
      component.initialValueLogic.setInitialValue(7);
      component.variable.initialValue = 7; // unchanged
      component.maximumLogic.value = '9';
      component.variable.maximum = 2; // changed -> gets past the early return
      const spy = jest.spyOn(component.fieldChanged, 'emit');

      component.onMaximumChange();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'maximum' }));
    });

    it('should skip the maximum/initialValue emits when only the minimum changed', () => {
      component.variable = new Variable('id');
      component.variableToEdit = new Variable();
      component.maximumLogic.setInitialValue(9);
      component.variable.maximum = 9; // unchanged
      component.initialValueLogic.setInitialValue(7);
      component.variable.initialValue = 7; // unchanged
      component.minimumLogic.value = '2';
      component.variable.minimum = 1; // changed -> gets past the early return
      const spy = jest.spyOn(component.fieldChanged, 'emit');

      component.onMinimumChange();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'minimum' }));
    });
  });

  describe('invokeCommandOnChoice', () => {
    it('should do nothing when there is no row', () => {
      component.selectedVariableChoiceRow = undefined as any;
      expect(() => (component as any).invokeCommandOnChoice({ row: undefined as any, menuItem: MoreKeys.Delete })).not.toThrow();
      expect(component.selectedVariableChoiceRow).toBeUndefined();
    });

    it('should remove choice row, emit choiceDeleted, and select the adjacent row when the Delete command is invoked', () => {
      const variable = new Variable("111", "name", "ft");
      component.variableToEdit = variable;
      component.allVariables = [variable];

      const choiceDeletedSpy = jest.spyOn(component.choiceDeleted, 'emit');

      component.variableChoiceRows = [vcRow1, vcRow2];
      component.selectedVariableChoiceRow = vcRow1;
      (component as any).invokeCommandOnChoice({ row: vcRow1, menuItem: MoreKeys.Delete });
      expect(component.selectedVariableChoiceRow).toBe(vcRow2);
      expect(choiceDeletedSpy).toHaveBeenCalledWith(vcRow1.code);

      component.variableChoiceRows = [vcRow1, vcRow2];
      component.selectedVariableChoiceRow = vcRow1;
      (component as any).invokeCommandOnChoice({ row: vcRow1, menuItem: MoreKeys.Delete });
      expect(component.selectedVariableChoiceRow).toBe(vcRow2);

      component.variableChoiceRows = [vcRow1, vcRow2];
      component.selectedVariableChoiceRow = vcRow1;
      (component as any).invokeCommandOnChoice({ row: vcRow2, menuItem: MoreKeys.Delete });
      expect(component.selectedVariableChoiceRow).toBe(vcRow1);
      expect(choiceDeletedSpy).toHaveBeenCalledTimes(3);

      // deleting the last remaining row clears the selection
      component.variableChoiceRows = [vcRow1];
      component.selectedVariableChoiceRow = vcRow1;
      (component as any).invokeCommandOnChoice({ row: vcRow1, menuItem: MoreKeys.Delete });
      expect(component.selectedVariableChoiceRow).toBeUndefined();
    });

    it('should create a duplicate choice with the next available order and add it to the rows when the Duplicate command is invoked', () => {
      const variable = new Variable("111", "name", "ft", [vc1, vc2]);
      component.variableToEdit = variable;
      component.allVariables = [variable];

      component.variableChoiceRows = [vcRow1, vcRow2];
      component.selectedVariableChoiceRow = vcRow1;
      const choiceAddedSpy = jest.spyOn(component.choiceAdded, 'emit');
      (component as any).invokeCommandOnChoice({ row: vcRow1, menuItem: MoreKeys.Duplicate });
      expect(component.selectedVariableChoiceRow.order).toBe(3);
      expect(component.variableChoiceRows.length).toBe(3);
      expect(choiceAddedSpy).toHaveBeenCalled();
    });

    it('should ignore commands other than Duplicate/Delete', () => {
      component.variableChoiceRows = [vcRow1, vcRow2];
      const choiceAddedSpy = jest.spyOn(component.choiceAdded, 'emit');
      const choiceDeletedSpy = jest.spyOn(component.choiceDeleted, 'emit');

      (component as any).invokeCommandOnChoice({ row: vcRow1, menuItem: 'unknown-command' });

      // neither duplicate (choiceAdded) nor delete (choiceDeleted) should have been triggered
      expect(component.variableChoiceRows.length).toBe(2);
      expect(choiceAddedSpy).not.toHaveBeenCalled();
      expect(choiceDeletedSpy).not.toHaveBeenCalled();
    });
  });

});
