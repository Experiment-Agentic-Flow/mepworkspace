import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EditFormulaComponent } from './edit-formula.component';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
//import { AssemblyVariableType, FormulaDto, TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
//import { FormulaService } from '../../services/formula.service';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { UnitOfMeasureAndMetadata, UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { BsConfirmModalComponent, FormulaDefinitionChanges, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { FormulaMetaData, Variable } from '@hcworkspace/ecui/twine-persist';
import { FormulaEngineService } from '@hcworkspace/ecui/formula-engine/data-access';
import { UnitDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { Component, Input } from '@angular/core';

@Component({ selector: 'mat-icon', template: '<span></span>' })
export class MockMatIconComponent { @Input() svgIcon: any; @Input() fontSet: any; @Input() isSvgIcon: any; }

describe('EditFormulaComponent', () => {
  let component: EditFormulaComponent;
  let fixture: ComponentFixture<EditFormulaComponent>;
  const formulaMetaDataEmpty = new FormulaMetaData();
  const units = new UnitOfMeasureAndMetadata();
  let unit = new UnitDto();
  unit.code = 'sqft';
  units.uom = new Array<UnitDto>();
  units.uom.push(unit);
  unit = new UnitDto();
  unit.code = 'meter';
  const unitsFromUnitRepository = units.uom.map(dto => new UnitWithCode(dto.code, undefined));

//   units.uom.push(unit);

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

  beforeEach(async(() => {
    // const formulaServiceStub = <any>{
    const formulaRepositoryStub = <any>{
      getById(id) {
        return of({ id: '1', name: 'Area', formulaMetaData: formulaMetaDataEmpty, formulaDefinition: 'Length * Width', unit: 'sqft', variables: [ {name: 'Length'} as any, {name: 'Width'} as any ] });
      },
      getFormulas() {
        return of([
          { id: '1', name: 'Area', formulaMetaData: formulaMetaDataEmpty, formulaDefinition: 'Length * Width', unit: 'sqft', variables: [ {name: 'Length'} as any, {name: 'Width'} as any ] },
          { id: '2', name: 'Formula 1', formulaMetaData: formulaMetaDataEmpty, formulaDefinition: 'Length * Width * Height', unit: 'cuyd', variables: [] }
        ]);
      },
      update(patch) {
        return of({ id: '1', name: 'test', formulaMetaData: formulaMetaDataEmpty, formulaDefinition: 'Length * Width', unit: 'sqft', variables: [] });
      },
      add(formula) {
        return of({ id: '1', name: 'test', formulaMetaData: formulaMetaDataEmpty, formulaDefinition: 'Length * Width', unit: 'sqft', variables: [] });
      }
    };

    const formulaEngineServiceStub = <any>{
      evaluateFormula() { return of([]); },
      evaluateFormulas() { return of([]); },
      validateFormula() { return of([]); },
      validateFormulas() { return of([]); }
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [
        EditFormulaComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/formulas' } },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        //{ provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        //{ provide: FormulaService, useFactory: () => formulaServiceStub },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaEngineService, useFactory: () => formulaEngineServiceStub }
      ]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditFormulaComponent);
    component = fixture.componentInstance;


    component.allFormulas = [{ id: '1', name: 'Area', isDeleted: false, formulaMetaData: formulaMetaDataEmpty, formulaDefinition: 'Length * Width', unit: 'sqft', variables: [] },
                             { id: '2', name: 'Formula 1', isDeleted: false, formulaMetaData: formulaMetaDataEmpty, formulaDefinition: 'Length * Width * Height', unit: 'cuyd', variables: [] }
                             //{ id: '3', name: 'Area 2', isDeleted: false, formulaMetaData: formulaMetaDataEmpty, formulaDefinition: 'Length * Width', unit: 'sqft', variables: [ {name: 'Length'} as any, {name: 'Width'} as any ] }
                            ];
    component.formula = component.allFormulas[0];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should disable rightpanel when formula definition textarea clicked', () => {
    component.disableRightPanel();
    expect(component.showEditVariablePanel).toBeFalsy();
    expect(component.selectedVariable).toBeUndefined();
  });

  it('should init', () => {
    //init 1
    //delete globalThis.twine;
    component.init("1");
    fixture.detectChanges();

    expect(component.formula.id).toBe("1");
    expect(component.allFormulas).toBeTruthy();

    //init 2
    //delete globalThis.twine;
    component.init("2");
    fixture.detectChanges();

    expect(component.formula.id).toBe("2");
    expect(component.allFormulas).toBeTruthy();

    //init 3 (not a valid id)
    //delete globalThis.twine;
    component.init("3");
    fixture.detectChanges();

    expect(component.formula).toBeFalsy();
    expect(component.allFormulas).toBeTruthy();

    //init from globalThis
    // globalThis.twine = {};
    // globalThis.twine.formula = component.allFormulas[1];
    // globalThis.twine.allFormulas = component.allFormulas;

    //init 3 (not a valid id)
    component.init("3");
    fixture.detectChanges();
    expect(component.formula).toBeFalsy();

    //valid id
    component.init("2");
    fixture.detectChanges();
    expect(component.formula.id).toBe("2");

  });

  it('should change formula name', () => {

    expect(component.formula.name).toBe("Area");
    component.nameLogic.setValueDirect("test");
    component.onChangeFormulaName();
    component.onChangeFormulaName();
    expect(component.formula.name).toBe("test");

    //don't allow blank names
    component.nameLogic.setValueDirect("");
    component.onChangeFormulaName();
    expect(component.formula.name).toBe("test");

    component.nameLogic.value = 'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdef';
    component.onChangeFormulaName();
    expect(component.nameLogic.hasError).toBeTruthy();
  });

  it('should not change to duplicate formula name', () => {

    expect(component.formula.name).toBe("Area");
    component.nameLogic.setValueDirect("Formula 1");
    component.onChangeFormulaName();
    expect(component.formula.name).toBe("Area");

  });

  it('should add new variable', () => {

    //add a new variable
    expect(component.formula.variables.length).toBe(0);
    //component.addNewVariable(AssemblyVariableType.Dimensional);
    component.addNewVariable();
    expect(component.formula.variables.length).toBe(1);

    component.addNewVariable();
    expect(component.formula.variables.length).toBe(2);

    //select variable1
    component.onVariableRowClick(component.formula.variables[0]);
    expect(component.formula.variables[0] === component.selectedVariable).toBeTruthy();

    //change variable1 name
    let event = { fieldName: 'name', oldValue: "", newValue: 'test' };
    component.onChangeVariable(event);
    expect(component.formula.variables[0].name).toBe("test");

    //select variable2
    component.onVariableRowClick(component.formula.variables[1]);
    expect(component.formula.variables[1] === component.selectedVariable).toBeTruthy();

    //change variable2 name
    event = { fieldName: 'name', oldValue: "", newValue: 'test2' };
    component.onChangeVariable(event);
    expect(component.formula.variables[1].name).toBe("test2");

    //select variable1
    component.onVariableRowClick(component.formula.variables[0]);
    expect(component.formula.variables[0] === component.selectedVariable).toBeTruthy();

    //change variable1 unit
    event = { fieldName: 'unit', oldValue: "", newValue: 'each' };
    component.onChangeVariable(event);
    expect(component.formula.variables[0].unit).toBe("each");

    //change variable1 maximum
    const event2 = { fieldName: 'maximum', oldValue: 0, newValue: 24 };
    component.onChangeVariable(event2);
    expect(component.formula.variables[0].maximum).toBe(24);

    //change order
    component.onVariablesRowOrderChange();

    //delete variable
    component.deleteDefinedVariable = component.formula.variables[0];
    component.formulaVariableDeleteConfirmOk();
    expect(component.formula.variables.length).toBe(1);
  });


  it('delete variable with detail',()=>{
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'test';
    variable.unit = 'acre';
    variable.note = 'note';
    variable.maximum = 100;
    variable.minimum = 3;
    variable.initialValue = 3;

    component.formula.variables = [variable];
    component.formulaVariableDeleteConfirmModal = new BsConfirmModalComponent();
    component.deleteVariable(variable);
    expect(component.deleteDefinedVariable).toEqual(variable);
    expect(component.selectedVariable).toBeUndefined();
    expect(component.showEditVariablePanel).toBeFalsy();
  });

  it('delete variable without detail',()=>{
    const variable = new Variable();
    variable.id = '1';
    variable.name = "test";

    component.formula.variables = [variable];
    component.formulaVariableDeleteConfirmModal = new BsConfirmModalComponent();
    component.deleteVariable(variable);
    expect(component.deleteDefinedVariable).toEqual(variable);
    expect(component.selectedVariable).toBeUndefined();
    expect(component.showEditVariablePanel).toBeFalsy();
  });

  it('should check variable', () => {
    component.showVariables = true;
    component.onVariableCheckbox();
    expect(component.showEditVariablePanel).toBeFalsy();
    expect(component.selectedVariable).toBeUndefined();
  })

  // it('on Change Formula Expression', () => {
  //   component.formulaDefinition = "Length * Width + 1";
  //   component.onChangeFormulaExpression();
  //   expect(component.formula.formulaDefinition).toBe("Length * Width + 1");
  // });

  // it('on Suggestion Selected', () => {
  //   let u1 = new UnitDto();
  //   u1.name = 'sqft';
  //   u1.unit = 'sqft';
  //   let u2 = new UnitDto();
  //   u1.name = 'm2';
  //   u2.unit = 'm2';

  //   let selection = new SuggestionSelection();
  //   const v = new UnitDto();
  //   v.name = 'sqft';
  //   v.unit = 'sqft';
  //   selection.suggestion = new UnitSearchType(v, v.code);
  //   component.unitSearchProvider.setItems([u1, u2]);

  //   component.onUnitSelected(selection);
  //   expect(component.unitLogic.hasError).toBeFalsy();


  //   component.unitLogic.value = 'sqft';
  //   component.onUnitSelected(selection);
  //   expect(component.unitLogic.value).toBe('sqft');
  // });

  // it('onUnitEntered', () => {
  //   let u1 = new UnitDto();
  //   u1.unit = 'sqft';
  //   let u2 = new UnitDto();
  //   u2.unit = 'm2';
  //   component.unitSearchProvider.setItems([u1, u2]);
  //   component.onUnitEntered();

  //   component.unitLogic.value = 'sqft';
  //   component.onUnitEntered();
  //   expect(component.unitLogic.hasError).toBeFalsy();

  //   component.unitLogic.value = 'aaa';
  //   component.onUnitEntered();
  //   expect(component.unitLogic.hasError).toBeTruthy();
  // });

  it('validate formula name key', () => {
    component.nameLogic.value = 'Test';
    component.validateNameKey();
    expect(component.nameLogic.hasError).toBeFalsy();

    component.nameLogic.value = 'Largest name value to test Maximum length validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdef';
    component.validateNameKey();
    expect(component.nameLogic.hasError).toBeTruthy();
  });

  it('onFormulaChanged', () => {
    const changes = new FormulaDefinitionChanges('2');

    component.formula.id = '2';
    component.formula.unit = 'acre'
    component.formula.formulaDefinition = "10 * 2";
    //component.formula.formulaMetaData = new FormulaMetaData();

    //component.formula.formulaMetaData.hasDefinitionError = true;

    //changes.formulaMetaData = new FormulaMetaData();
    component.onFormulaChanged(changes);

    //expect(component.formula.formulaMetaData.hasDefinitionError).toBeFalsy(); // should change
    expect(component.formula.formulaDefinition).toBe("10 * 2"); // should not change
    expect(component.formula.unit).toBe("acre"); // should not change

    changes.formulaDefinition = "5 * 5";
    component.onFormulaChanged(changes);

    expect(component.formula.formulaDefinition).toBe("5 * 5"); // should change
    //expect(component.formula.formulaMetaData.hasDefinitionError).toBeFalsy(); // should not change
    expect(component.formula.unit).toBe("acre"); // should not change

    // diff id
    changes.id = "100";
    changes.unit = "test";
    component.onFormulaChanged(changes);

    expect(component.formula.unit).toBe("acre"); // should not change

    changes.id = "2";
    changes.formulaDefinition = "2 + 2";
    component.formula.id = '2';
    component.formula.formulaDefinition = "2 + 2";
    const spy = spyOn(component,'saveFormula');
    component.onFormulaChanged(changes);
    expect(spy).toHaveBeenCalled();

  });

});
