import { waitForAsync, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { EditAssembliesContainerComponent } from './edit-assemblies-container.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of, throwError } from 'rxjs';
import {
  Variable
} from '@hcworkspace/ecui/twine-persist';
import {
  Assembly,
  LibraryData as LibraryDataVM,
  AssembliesFacade,
  AssemblyToggleItem,
  CostLibraryConfig
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Wbs, WbsHierarchy, WbsType as WbsTypeVM } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { AddEstimateTakeoffItem, BrowserListItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/estimates/feature';
import {
  BsConfirmModalComponent,
  TableComponent,
  FormulaDefinitionChanges,
  MoreKeys,
  UiCommonModule,
  ConfirmModalData,
  TextInputLogic
} from '@hcworkspace/ecui/ui-common';
import { FieldPath, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { CompiledFormulaResult, FormulaEngineErrorReturn } from '@hcworkspace/ecui/formula-engine/data-access';
import {
  AssemblyDto,
  AssemblyMember,
  AssemblyMemberType,
  ItemDto
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { HttpClientModule } from '@angular/common/http';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UnitBase, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { Component, Input } from '@angular/core';
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';

/* TODO: REvisit
Commented out due to strange error below:
02 02 2022 13:56:21.762:ERROR [Chrome Headless 77.0.3844.0 (Windows 10) | EditAssembliesContainerComponent | should add new assembly member]: Uncaught TypeError: Cannot set property 'membersERROR: HttpErrorResponse{headers: HttpHeaders{normalizedNames: Map{}, lazyUpdate: null, headers: Map{}}, status: 0, statusText: 'Unknown Error', url: 'http://localhost:49792/costlibraries/items/1', ok: false, name: 'HttpErrorResponse', message: 'Http failure response for http://localhost:49792/costlibraries/items/1: 0 Unknown Error', error: ProgressEvent{isTrusted: true}}      
Chrome Headless 77.0.3844.0 (Windows 10): Executed 106 of 297 (1 FAILED) (skipped 5) (0 secs / 5.654 secs)
*/
describe(EditAssembliesContainerComponent.name, () => {
  let component: EditAssembliesContainerComponent;
  let fixture: ComponentFixture<EditAssembliesContainerComponent>;
  //   let units = new UnitOfMeasureAndMetadata();
  //   let unit = new UnitDto();
  //   unit.unit = 'sqft';
  //   units.uom = new Array<UnitDto>();
  //   units.uom.push(unit);
  //   unit = new UnitDto();
  //   unit.unit = 'meter';
  //   units.uom.push(unit);

  //   const unitsFacadeStub = <any>{
  //     get allUnitOfMeasureAndMetadata$() {
  //       return of(units);
  //     },
  //     loadAllUnitOfMeasureAndMetadata() {}
  //     };

  const assembliesFacadeStub = <any>{
    addAssembly: (value: any) => {},
    createdAssembly: () => {},
    updateAssembly(id: string) {
      return of([]);
    },
    get updatedAssembly$() {
      return of(undefined);
    },
    get createAssemblyError$() {
      return of("error");
    },
    clearAssemblyError() {}
  };

  const formulaEngineManagerStub = <any>{
    validateFormula(formula: any) {
      return of([new CompiledFormulaResult()]);
    },
    assemblyFormulaRepository: <any>{
      deleteAssembly(assembly: any) {
        return;
      },
      deleteAssemblyMemberById(id: any){
        return;
      }
    },
    deleteAssemblyMemberById: <any>{
      deleteAssembly(assembly: any) {
        return;
      }
    }
  };

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of(undefined);
    }
  };

  const routerStub = <any>{
    navigate() {},
    get queryParams() { return of({ isNotFound: false }) },
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        HttpClientModule,
        TranslocoLocaleModule.init(),
        MatIconModule,
        RouterTestingModule,
        FormsModule,
        UiCommonModule,
        UtilsCommonModule
      ],
      declarations: [
        EditAssembliesContainerComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        //        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: FormulaEngineManager, useFactory: () => formulaEngineManagerStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: Router, useFactory: () => routerStub },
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
     })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditAssembliesContainerComponent);
    component = fixture.componentInstance;

    component.assembly = new Assembly();
    component.assembly.id = '1234';
    component.assembly.formulaMetaData = 'formula 1';
    component.assembly.members = [];
    component.assembly.variables = [];

    component.library = new LibraryDataVM();
    component.assemblyVariables = [];
    component.assemblyMembers = [];
    component.units = [];

    component.assemblyToggleItem = new AssemblyToggleItem();
    // For testing, By default assembly member will be visible
    component.assemblyToggleItem.assemblyMember = true;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should disable rightpanel when formula definition textarea clicked', () => {
    component.disableRightPanel();
    expect(component.showEditvariablePanel).toBeFalsy();
    expect(component.showEditMemberPanel).toBeFalsy();
    expect(component.noAssembliesSelected).toBeTruthy();
    expect(component.selectedVariableRow).toBeUndefined();
    expect(component.selectedMemberRow).toBeUndefined();
  });

  it('should add new assembly member', () => {
    let member = new AssemblyMember();
    member.id = '1';
    member.description = 'desc';
    component.assemblyMembers = [member];
    const translocoService = TestBed.inject(TranslocoService);
    const createTypeTextMapsSpy = spyOn(component, 'createTypeTextMaps');
    component.tableComponent = new TableComponent(translocoService);
    component.addNewAssemblyMember(AssemblyMemberType.Item);

    expect(component.assemblyMembers.length).toBeGreaterThan(0);
    expect(component.memberTypeTextMap.length).toBe(0);
    expect(createTypeTextMapsSpy).toHaveBeenCalled();

    let variable = new Variable();
    variable.id = '1';
    component.assemblyVariables = [variable];
    component.addNewVariable(/*AssemblyVariableType.Dimensional*/);
    expect(component.assemblyVariables.length).toBeGreaterThan(0);
  });

  it('should return selected hier wbs types', () => {
    //component.library.systemWbsTypes = new Array<WbsTypeVM>();
    //component.library.wbsTypes = new Array<WbsTypeVM>();
    component.library.wbsHierarchies = [];

    const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("Test 1", 2);
    component.library.wbsHierarchies.push(wbsHierarchy);

    expect(component.selectedHierWbsTypes.length).toBe(1);

    expect(component.wbsHierarchies.length).toBeGreaterThan(0);
    expect(component.showWbs).toBe(false);

    // else part
    component.library.wbsHierarchies = [];

    expect(component.selectedHierWbsTypes.length).toBe(0);

    component.library.wbsHierarchies = undefined;
    expect(component.selectedHierWbsTypes.length).toBe(0);

    component.assembly = undefined;
    expect(component.showWbs).toBe(true);
  });

  it('should return selected flat wbs types', () => {
    //component.library.systemWbsTypes = new Array<WbsTypeVM>();
    expect(component.selectedFlatWbsTypes.length).toBe(0);
    component.library.wbsHierarchies = [];

    let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("Test 1", 1);
    component.library.wbsHierarchies.push(wbsHierarchy);

    expect(component.selectedFlatWbsTypes.length).toBe(1);

    component.library.wbsHierarchies = [];

    // else part
    wbsHierarchy = WbsHierarchy.createSimpleHierarchy("Test 1", 2);
    component.library.wbsHierarchies.push(wbsHierarchy);
    
    expect(component.selectedFlatWbsTypes.length).toBe(0);

    component.library.wbsHierarchies = undefined;
    expect(component.selectedHierWbsTypes.length).toBe(0);
  });

  it('should collapse Wbs lists', () => {
    const spy = spyOn(component.collapseChildWbsLists, 'next');
    component.collapseWbsLists('');
    expect(spy).toHaveBeenCalled();
  });

  it('On Row click', () => {
    component.onMemberRowClick(new AssemblyMember());
    expect(component.showEditMemberPanel).toBeTruthy();
    expect(component.noAssembliesSelected).toBeFalsy();
    expect(component.showEditvariablePanel).toBeFalsy();
    expect(component.isVariableAddDisabled).toBeFalsy();

    component.onVariableRowClick(new Variable());
    expect(component.showEditMemberPanel).toBeFalsy();
    expect(component.noAssembliesSelected).toBeFalsy();
    expect(component.showEditvariablePanel).toBeTruthy();

    const variable = new Variable();
    //variable.isRowSelected = false;
    component.assemblyVariables = [variable];
    component.onMemberRowClick(new AssemblyMember());
    expect(component.assemblyVariables.length).toBe(1);
  });

  it('On suggestion selected', () => {
    component.assembly.wbses = {};
    component.assemblyMember = new AssemblyMember();
    component.assemblyMember.id = '1';
    component.assembly.formulaMetaData =
      '{"isProcedure": false, "hasDefinitionError": false, "variablesUsed": ["old"], "formulasUsed": [], "errors": []}';
    component.assemblyMembers.push(component.assemblyMember);

    component.onChangeMember({ fieldName: FieldPath.nameof<AssemblyMember>('unit'), value: 'sqft' });
    expect(component.assemblyMember.unit).toBe('sqft');

    component.assemblyVariable = new Variable();
    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>('unit'), oldValue: 'old', newValue: 'bag' });

    component.units = [new UnitWithCode('old',new UnitBase('unit','type','unit type',1,1)), new UnitWithCode('bag',new UnitBase('unit','type','unit type',1,1))]
    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>('unit'), oldValue: 'old', newValue: 'bag' });
    expect(component.assemblyVariable.unit).toEqual('bag');
  });

  it('On variable name and note change', () => {
    component.assembly.wbses = {};
    component.assembly.formulaMetaData =
      '{"isProcedure": false, "hasDefinitionError": false, "variablesUsed": [], "formulasUsed": [], "errors": []}';
    component.assemblyMember = new AssemblyMember();
    component.assemblyMember.id = '1';
    component.assemblyMembers = [component.assemblyMember];

    component.onChangeMember({ fieldName: FieldPath.nameof<AssemblyMember>('description'), value: 'name' });
    expect(component.assemblyMember.description).toBe('name');

    component.onChangeMember({ fieldName: FieldPath.nameof<AssemblyMember>('formulaDefinition'), value: 'formula' });
    expect(component.assemblyMember.formulaDefinition).toBe('formula');

    component.onChangeMember({ fieldName: FieldPath.nameof<AssemblyMember>('description'), value: 'description' });
    expect(component.assemblyMember.description).toBe('description');

    component.assemblyVariable = new Variable();
    component.assemblyVariable.minimum = 2;
    component.assemblyVariable.maximum = 6;
    component.assemblyVariable.initialValue = 2;
    component.assemblyVariables = [component.assemblyVariable];
    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>('name'), oldValue: '', newValue: 'variable' });
    expect(component.assemblyVariable.name).toBe('variable');

    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>('note'), oldValue: '', newValue: 'note' });
    expect(component.assemblyVariable.note).toBe('note');

    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>('minimum'), oldValue: 2, newValue: 1 });
    expect(component.assemblyVariable.minimum).toBe(1);

    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>('maximum'), oldValue: 6, newValue: 5 });
    expect(component.assemblyVariable.maximum).toBe(5);

    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>("initialValue"), oldValue: 2, newValue: 1 });
    expect(component.assemblyVariable.initialValue).toBe(1);

    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>('minimum'), oldValue: 1, newValue: undefined });
    expect(component.assemblyVariable.minimum).toBe(undefined);

    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>('maximum'), oldValue: 5, newValue: undefined });
    expect(component.assemblyVariable.maximum).toBe(undefined);

    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>("initialValue"), oldValue: 1, newValue: undefined });
    expect(component.assemblyVariable.initialValue).toBe(undefined);

    component.assemblyVariable.name = "variable";
    component.assemblyVariables = [component.assemblyVariable];
    component.assemblyMember.formulaMetaData =
    '{"isProcedure": false, "hasDefinitionError": true, "variablesUsed": ["old"], "formulasUsed": [], "errors": []}';
    component.assemblyMember.formulaDefinition =  'old * 2';

    component.assemblyMembers = [component.assemblyMember];
    component.assembly.formulaMetaData =
    '{"isProcedure": false, "hasDefinitionError": true, "variablesUsed": ["old"], "formulasUsed": [], "errors": []}';
    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>('name'), oldValue: 'old', newValue: 'variable' });
    expect(component.assemblyVariable.name).toBe('variable');

    component.assemblyMembers = [component.assemblyMember];
    component.assembly.formulaMetaData =
    '{"isProcedure": false, "hasDefinitionError": false, "variablesUsed": ["old"], "formulasUsed": [], "errors": []}';
    component.onChangeVariable({ fieldName: FieldPath.nameof<Variable>('name'), oldValue: 'old', newValue: 'variable' });
    expect(component.assemblyVariable.name).toBe('variable');

  });

  it('on Item Add', () => {
    const itemDto = new ItemDto();
    itemDto.id = '1';
    itemDto.code = 'code'; //takeoffCode = 'code';
    itemDto.description = 'desc';

    const assemblyMemberData = BrowserListItem.createFromItemDto(itemDto, "").toAddEstimateTakeoffItem();

    component.assembly.wbses = {};

    component.assemblyMember = new AssemblyMember();
    component.onSetMemberItem(new AddEstimateTakeoffItem());

    component.onSetMemberItem(assemblyMemberData);
    expect(component.assemblyMember.description).toBe('desc');
    expect(component.assemblyMember.code).toBe('code');

    const assembly = new AssemblyDto();
    assembly.id = '123';
    spyOnProperty(assembliesFacadeStub, 'updatedAssembly$').and.returnValue(of(assembly) as any);
    component.onSetMemberItem(assemblyMemberData);
    expect(component.assemblyMember.description).toBe('desc');
    expect(component.assemblyMember.code).toBe('code');
  });

  it('setAssembly data', () => {
    component.setAssembly = undefined;
    expect(component.assembly).toBeDefined();

    let assembly = new Assembly();
    assembly.id = '1';
    assembly.code = '1';
    const assemblyMember = new AssemblyMember();
    const assemblyMembers = [];
    assemblyMember.description = 'test';
    assemblyMember.formulaDefinition = 'sqft * 2';
    assemblyMember.memberType = AssemblyMemberType.Item;
    //assemblyMember.memberTypeName = 'item';
    assemblyMembers.push(assemblyMember);
    const assemblyVariable = new Variable();
    const assemblyVariables = [];
    assemblyVariable.name = 'variable 1';
    //assemblyVariable.variableType = AssemblyVariableType.Dimensional;
    assemblyVariables.push(assemblyVariable);
    assemblyVariables.push(assemblyVariable);
    assembly.variables = assemblyVariables;
    assembly.members = assemblyMembers;

    let result = new CompiledFormulaResult();
    result.id = '3';
    result.isProcedure = false;
    let error = new FormulaEngineErrorReturn();
    error.code = '1';
    error.message = 'Error';
    error.lineNumber = 1;
    error.columnNumber = 3;
    error.context = 'context';
    error.producer = 'producer';
    let error1 = new FormulaEngineErrorReturn();
    error1.code = '2';
    error1.message = 'Error1';
    error1.lineNumber = 2;
    error1.columnNumber = 3;
    error1.context = 'context';
    error1.producer = 'producer';
    result.errors = [error, error1];
    result.itemPropertiesReferenced = [];
    result.variablesReferenced = ['variable1', 'variable2', 'variable3'];
    result.supportFormulasReferenced = [];
    result.unitsReferenced = [];
    result.itemPropertiesUpdated = {};

    const spy = TestBed.inject(FormulaEngineManager);
    spyOn(spy, 'validateFormula').and.returnValue(of(result) as any);

    component.setAssembly = assembly;
    expect(component.assembly).toBeDefined();

    assembly = new Assembly();
    assembly.id = '1';
    assembly.code = '1';
    assembly.formulaDefinition = '10 * 2';
    assembly.formulaMetaData =
    '{"isProcedure": false, "hasDefinitionError": false, "variablesUsed": [], "formulasUsed": [], "errors": []}';
    assembly.variables = undefined;
    
    component.setAssembly = assembly;
    expect(component.assembly).toBeDefined();

    component.selectedVariableRow = assemblyVariable;
    component.selectedMemberRow = assemblyMember;

    component.assemblyToggleItem.assemblyMember = false;
    component.assemblyToggleItem.variable = false;
    expect(component.toggle.variable).toBeFalsy();
  });

  //delete assembly member
  it('delete the assembly member with details', () => {
    component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
    const assembly = new Assembly();
    assembly.id = '1';
    assembly.code = '1';
    const assemblyMember = new AssemblyMember();
    assemblyMember.id = '2';
    assemblyMember.description = 'desc';
    assemblyMember.formulaDefinition = 'sqft * 2';
    assemblyMember.memberType = AssemblyMemberType.Item;
    //assemblyMember.memberTypeName = 'Item';
    component.assemblyMembers.push(assemblyMember);
    component.deleteAssemblyMember(assemblyMember);
    expect(component.deleteDefinedMember).toBeDefined();
    expect(component.assemblyMembers.length).toBe(1);
  });

  it('delete the assembly member without any details', () => {
    const assembly = new Assembly();
    assembly.id = '1';
    assembly.code = '1';
    const assemblyMember = new AssemblyMember();
    assemblyMember.id = '2';
    assemblyMember.memberType = AssemblyMemberType.Item;
    component.assemblyMember = assemblyMember;
    component.assemblyMembers.push(assemblyMember);
    component.assembly.members = [assemblyMember];
    component.deleteAssemblyMember(assemblyMember);
    //expect(component.membersColumnHeadersLogic.rows.length).toBe(0);

    const assemblyMember1 = new AssemblyMember();
    assemblyMember1.id = '3';
    component.assemblyMember = assemblyMember;
    component.deleteAssemblyMember(assemblyMember1);
    //expect(component.membersColumnHeadersLogic.rows.length).toBe(0);

    component.assemblyMember = assemblyMember1;
    component.deleteAssemblyMember(assemblyMember1);
    //expect(component.membersColumnHeadersLogic.rows.length).toBe(0);

    const member = new AssemblyMember();
    member.id = '4';
    component.assemblyMember = member;
    component.deleteAssemblyMember(new AssemblyMember());
    //expect(component.membersColumnHeadersLogic.rows.length).toBe(0);

    component.assembly = assembly;
    expect(component.assemblyData).toBe(assembly);

    component.assembly = undefined;
    expect(component.assemblyData).toBe(undefined);
  });

  it('else part with showAssemblyMemberDeleteConfirmModal', () => {
    component.assemblyMemberDeleteConfirmModal = undefined;
    component.showAssemblyMemberDeleteConfirmModal();
    expect(component.assemblyMemberDeleteConfirmModal).toBeUndefined();

    component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
    component.showAssemblyMemberDeleteConfirmModal();
    expect(component.assemblyMemberDeleteConfirmModal.validatorBlur({value: 'new'})).toBeTruthy();
  });

  it('else part with deleteAssemblyMember', () => {
    const assemblyMember = new AssemblyMember();
    assemblyMember.id = undefined;
    assemblyMember.formulaDefinition = 'formula';
    component.deleteAssemblyMember(assemblyMember);
    expect(component.deleteDefinedMember).toBe(undefined);
  });

  //delete assembly variable
  it('should delete variable with details attached', () => {
    const member = new AssemblyMember();
    member.id = '1';
    member.description = 'name';
    member.formulaMetaData =
      '{"isProcedure": false, "hasDefinitionError": false, "variablesUsed": [], "formulasUsed": [], "errors": []}';

    const member1 = new AssemblyMember();
    member1.id = '2';
    member1.description = 'name1';
    member1.formulaMetaData =
      '{"isProcedure": false, "hasDefinitionError": false, "variablesUsed": [], "formulasUsed": [], "errors": []}';

    component.assembly.formulaMetaData =
      '{"isProcedure": false, "hasDefinitionError": false, "variablesUsed": [], "formulasUsed": [], "errors": []}';

    component.assemblyMember = member;
    component.assembly.members = [member, member1];
    component.assemblyMembers = [member, member1];

    const variable = new Variable();
    variable.id = '1';
    variable.name = 'name';
    variable.note = 'note';

    const variable1 = new Variable();
    variable1.id = '2';
    variable1.name = 'name1';
    variable1.note = 'note1';

    const variable2 = new Variable();
    variable2.id = '3';
    variable2.name = 'name2';
    variable2.note = 'note2';

    component.assemblyVariables = [variable, variable1, variable2];
    component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
    component.deleteAssemblyVariable(variable);
    expect(component.deleteDefinedVariable).toEqual(variable);
  });

  it('should delete variable without details attached', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'name';

    const variable1 = new Variable();
    variable.id = '2';
    variable.name = undefined;
    component.assemblyVariable = variable;
    component.assembly.variables = [variable1];
    component.assembly.formulaMetaData =
      '{"isProcedure": false, "hasDefinitionError": false, "variablesUsed": [], "formulasUsed": [], "errors": []}';

    component.assemblyVariables = [variable1];
    component.deleteAssemblyVariable(variable1);
    expect(component.showEditvariablePanel).toBe(false);
    //expect(component.variablesColumnHeadersLogic.rows.length).toBe(0);

    component.deleteAssemblyVariable(variable);

    component.assemblyVariables = [variable1];
    component.assembly.variables = [variable];
    component.assemblyVariable = variable;
    component.deleteAssemblyVariable(variable1);

    component.assemblyVariable = variable1;
    component.assembly.variables = [variable];
    component.deleteAssemblyVariable(variable1);
    expect(component.showEditMemberPanel).toBeFalsy();
  });

  it('should confirm delete in the model', () => {
    component.assembly.formulaMetaData =
      '{"isProcedure": false, "hasDefinitionError": false, "variablesUsed": [], "formulasUsed": [], "errors": []}';

    const variable = new Variable();
    variable.id = '1';
    variable.name = 'name';
    component.deleteDefinedVariable = variable;
    component.assemblyVariables = [variable];
    component.assemblyVariableDeleteConfirmOk();
    expect(component.assemblyVariable).toBeUndefined();
    //expect(component.variablesColumnHeadersLogic.rows.length).toBe(0);
/*
    const variable1 = new Variable();
    variable1.id = '1';
    variable1.name = 'name';

    const variable2 = new Variable();
    variable2.id = '2';
    variable2.name = 'name1';

    component.assemblyVariable = variable1;
    component.assembly.variables = [variable1, variable2];
    component.assemblyVariables = [variable1, variable2];
*/
  });

  it('else part with showAssemblyVariablerDeleteConfirmModal', () => {
    component.assemblyVariableDeleteConfirmModal = undefined;
    component.showAssemblyVariableDeleteConfirmModal(false);
    expect(component.assemblyVariableDeleteConfirmModal).toBeUndefined();

    component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
    component.showAssemblyVariableDeleteConfirmModal(false);
    expect(component.assemblyVariableDeleteConfirmModal.validatorBlur({value: 'new'})).toBeTruthy();
  });

  it('on members Row order change', () => {
    const member = new AssemblyMember();
    member.id = '1';
    member.description = 'name';

    const member1 = new AssemblyMember();
    member1.id = '2';
    member1.description = 'name1';

    component.assemblyMember = member;
    component.assembly.members = [member, member1];
    component.assemblyMembers = [member, member1];
    component.onMembersRowOrderChange();

    expect(component.assembly.members[0].order).toEqual(1);
    expect(component.assembly.members[1].order).toEqual(2);
  });

  it('on variables Row order change', () => {
    const variable = new Variable();
    variable.id = '1';
    variable.name = 'name';

    const variable1 = new Variable();
    variable1.id = '2';
    variable1.name = 'name1';

    component.assemblyVariable = variable;
    component.assembly.variables = [variable, variable1];
    component.assemblyVariables = [variable, variable1];
    component.onVariablesRowOrderChange();

    //TODO fix it
    // expect(component.assemblyVariables[0].order).toEqual(1);
    // expect(component.assemblyVariables[1].order).toEqual(2);
  });

  it('moreMenu Item Selected OnMember', () => {
    component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
    let member = new AssemblyMember();
    member.id = '1';
    member.description = 'name';
    member.formulaDefinition = 'formula';
    member.unit = 'sqft';
    member.formulaMetaData =
      '{"isProcedure":false,"hasDefinitionError":false,"variablesUsed":[],"formulasUsed":[],"errors":[]}';

    let member1 = new AssemblyMember();
    member1.id = '2';
    member1.description = 'name1';
    member.unit = 'sqft';

    component.assemblyMember = member;
    component.assembly.members = [member, member1];
    component.assemblyMembers = [member, member1];
    
    component.moreMenuItemSelectedOnMember({ row: member1, menuItem: MoreKeys.Duplicate });

    component.moreMenuItemSelectedOnMember({ row: member1, menuItem: MoreKeys.Delete });
    expect(component.deleteDefinedMember).toBeDefined();
  });

  it('moreMenu Item Selected OnVariable', () => {
    component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
    component.assembly.formulaMetaData = '{"isProcedure":false,"hasDefinitionError":false,"variablesUsed":["variable1", "variable2"],"formulasUsed":[],"errors":[]}';
    let variable = new Variable();
    variable.id = '1';
    variable.name = 'variable1';
    variable.order = 1;
    variable.unit = 'bag';

    let variable1 = new Variable();
    variable1.id = '2';
    variable1.name = 'variable2';
    variable.order = 2;

    component.assemblyVariable = variable;
    component.assembly.variables = [variable, variable1];
    component.assemblyVariables = [variable, variable1];

    component.moreMenuItemSelectedOnVariable({ row: variable1, menuItem: MoreKeys.Duplicate });

    component.moreMenuItemSelectedOnVariable({ row: variable1, menuItem: MoreKeys.Delete });
    expect(component.deleteDefinedMember).toBe(undefined);
  });

  it('onFormulaChanged', () => {
    const changes = new FormulaDefinitionChanges('2');

    component.assembly.formulaMetaData =
      '{"isProcedure": false, "hasDefinitionError": false, "variablesUsed": [], "formulasUsed": [], "errors": []}';
    component.assembly.id = '2';

    component.onFormulaChanged(changes, true);
    expect(component.assembly).toBeDefined();

    component.assembly.unit = 'acre';
    component.assembly.formulaDefinition = '10 * 2';
    //component.assembly.formulaMetaData = "";

    //changes.formulaMetaData = new FormulaMetaData();
    component.onFormulaChanged(changes, false);

    //expect(component.assembly.formulaMetaData.indexOf("isProcedure")).toBeGreaterThanOrEqual(0); // should change
    expect(component.assembly.formulaDefinition).toBe('10 * 2'); // should not change
    expect(component.assembly.unit).toBe('acre'); // should not change

    changes.formulaDefinition = '5 * 5';
    component.onFormulaChanged(changes);

    expect(component.assembly.formulaDefinition).toBe('5 * 5'); // should change
    expect(component.assembly.unit).toBe('acre'); // should not change

    // diff id
    changes.id = '100';
    changes.unit = 'test';
    component.onFormulaChanged(changes);

    expect(component.assembly.unit).toBe('acre'); // should not change

    changes.id = '2';
    changes.formulaDefinition = '2 + 2';
    const spy = spyOn(component, 'saveAssembly');
    component.onFormulaChanged(changes);
    // expect(spy).toHaveBeenCalled();

    component.assembly = undefined;
    component.onFormulaChanged(changes, true);

  });

  it('should select the next row on deleting a member', () => {
    const assembly = new Assembly();
    assembly.id = '1';
    assembly.code = '1';
    const assemblyMember = new AssemblyMember();
    assemblyMember.id = '2';
    assemblyMember.memberType = AssemblyMemberType.Item;
    component.assemblyMember = assemblyMember;
    component.assemblyMembers.push(assemblyMember);

    const assemblyMember1 = new AssemblyMember();
    assemblyMember1.id = '2';
    assemblyMember1.memberType = AssemblyMemberType.Item;
    component.assemblyMembers.push(assemblyMember1);
    component.handleAssemblyMemberDelete(0);

    expect(component.selectedMemberRow).toEqual(assemblyMember1);
    expect(component.assemblyMember).toEqual(assemblyMember1);

    component.handleAssemblyMemberDelete(0);

    expect(component.selectedMemberRow.id).toBe('2');
    expect(component.assemblyMember).toBeDefined();
  });

  it('else part of handleAssemblyMemberDelete', () => {
    let member = new AssemblyMember();
    member.id = '2';
    member.description = 'desc';
    let member1 = new AssemblyMember();
    member1.id = '3';
    member1.description = 'desc1';
    component.assemblyMembers = [member, member1];
    component.handleAssemblyMemberDelete(1);
    expect(component.assemblyMember).toBeDefined();

    component.handleAssemblyMemberDelete(2);
    expect(component.selectedMemberRow).toBeDefined();
    expect(component.selectedMemberRow.id).toBe('3');
    expect(component.assemblyMember).toBeDefined();
  });

  it('else part of toggle', () => {
    component.assemblyToggleItem = new AssemblyToggleItem();
    component.assemblyToggleItem.variable = false;
    component.selectedMemberRow = undefined;
    expect(component.toggle).toBeDefined();
  });

  //TODO: fix it
  it('should validate error', () => {
    spyOnProperty(assembliesFacadeStub, 'createAssemblyError$').and.returnValue(of(undefined));    
    component.ngOnInit();
    expect(component.showSnackbar).toBeTruthy();
  })

  it('else part of handleVariableDelete', () => {
    component.assembly.formulaMetaData =
      '{"isProcedure":false,"hasDefinitionError":false,"variablesUsed":[],"formulasUsed":[],"errors":[]}';

    const member = new AssemblyMember();
    member.id = '1';
    member.description = 'name';
    member.formulaDefinition = 'formula'
    member.formulaMetaData =
      '{"isProcedure":false,"hasDefinitionError":false,"variablesUsed":[],"formulasUsed":[],"errors":[]}';

    component.assemblyMembers = [member];
    component.formulaMemberIconInfo(member);
    let variable = new Variable();
    variable.id = '2';
    variable.name = 'Variable1';
    let variable1 = new Variable();
    variable1.id = '3';
    variable1.name = 'Variable2';
    component.assemblyVariables = [variable, variable1];
    component.handleVariableDelete(component.assemblyVariables[1]);
    expect(component.selectedVariableRow).toBeDefined();
  });

  it('should remove deleted wbses', () => {  
    component.removeWbsHierarchyIds = undefined;

    let wbsItem = new Wbs();
    wbsItem.id = "001";
    wbsItem.wbsType = new WbsTypeVM();
    wbsItem.wbsType.code = 'testWbs';
    wbsItem.wbsType.wbsHierarchyId = 'removewbs';
    component.removeWbsHierarchyIds = ['removewbs'];

    component.assembly.wbses = { ['testWbs']: wbsItem };
    component.removeWbsHierarchyIds = ['remove'];

    component.removeWbsHierarchyIds = ['removewbs'];
    expect(component.assembly.wbses[wbsItem.wbsType.code]).toBeUndefined();
  });

  it("to String Safe",()=>{
    expect(component.toStringSafe(1)).toEqual("");
    expect(component.toStringSafe('1')).toEqual("1");
  });

  it('should confirm assembly Member Delete',()=>{
    let member = new AssemblyMember();
    member.id = '1';
    member.description = 'name';
    member.formulaDefinition = 'formula';
    member.unit = 'sqft';
    member.formulaMetaData =
      '{"isProcedure":false,"hasDefinitionError":false,"variablesUsed":[],"formulasUsed":[],"errors":[]}';

    let member1 = new AssemblyMember();
    member1.id = undefined;
    member1.description = 'name1';
    member1.unit = 'sqft';

    let member2 = new AssemblyMember();
    member2.id = '2';
    member2.description = 'name2';
    member2.unit = 'sqft';

    component.assemblyMember = member;
    component.assembly.members = [member, member1, member2];
    component.assemblyMembers = [member, member1, member2];
    component.deleteDefinedMember = member;
    expect(component.assemblyMembers.length).toEqual(3);

    component.assemblyMemberDeleteConfirmOk();
    expect(component.assemblyMembers.length).toEqual(2);

    component.assemblyMember = member1;
    component.assembly.members = [member1, member2];
    component.assemblyMembers = [member1, member2];
    component.deleteDefinedMember = member1;
    component.assemblyMemberDeleteConfirmOk();
    expect(component.assemblyMembers.length).toEqual(1)
  })
  
  it('should initialize Assembly Members', () => {

    component.assemblyMembers = undefined;
    component.doAssemblyValidate(new Assembly());
    component.assembly = undefined;
    component.initializeAssemblyMembers();
    
    component.assembly = new Assembly();
    component.assembly.id = '1234';
    component.assembly.formulaMetaData = 'formula 1';

    let member1 = new AssemblyMember();
    member1.id = undefined;
    member1.description = 'name1';
    member1.unit = 'sqft';
    member1.order = 1;

    let member2 = new AssemblyMember();
    member2.id = '2';
    member2.description = 'name2';
    member2.unit = 'sqft';
    member2.order = 2;

    member1.formulaMetaData = '{"isProcedure":false,"hasDefinitionError":false,"variablesUsed":[],"formulasUsed":[],"errors":[]}';
    component.assembly.members = [member1, member2];
    component.assembly.variables = undefined;
    component.assemblyMembers = [];
    component.initializeAssemblyMembers();

    expect(component.assemblyMembers.length).toEqual(2);
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
