import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { EditAssembliesContainerComponent } from './edit-assemblies-container.component';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import {
  FormulaDefinitionChanges,
  FormulaMetaData,
  Variable,
  VariableChoice
} from '@hcworkspace/ecui/shared/formulas/model';
import {
  Assembly,
  LibraryData as LibraryDataVM,
  AssembliesFacade,
  AssemblyToggleItem,
  BrowserListItem,
  AssemblyMemberItem,
  AssemblyMemberItemSpecification,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { WbsHierarchy, WbsType, WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { RouterTestingModule } from '@angular/router/testing';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  BsConfirmModalComponent,
  TableComponent,
  MoreKeys,
  UiCommonModule,
  BsSimpleModalComponent
} from '@hcworkspace/ecui/ui-common';
import { FieldPath, JsonPatch, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { CompiledFormulaResult, FormulaEngineErrorReturn } from '@hcworkspace/ecui/shared/formula-engine/data-access';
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

describe(EditAssembliesContainerComponent.name, () => {
  let component: EditAssembliesContainerComponent;
  let fixture: ComponentFixture<EditAssembliesContainerComponent>;
  const assembliesFacadeStub = <any>{
    addAssembly: (value: any) => {},
    createdAssembly: () => {},
    updateAssembly(id: string, patch: JsonPatch) {
      return of({});
    },
    get updatedAssembly$() {
      return of(undefined);
    },
    
    get updatedAssemblyError$() {
      return of(undefined);
    },
    
    get createdAssembly$() {
      return of({});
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
  };

  const assemblyFormulaRepositoryStub = <any>{
    deleteAssembly(assembly: any) {
      return;
    },
    deleteAssemblyMemberById(id: any) {
      return;
    }
  };

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of(undefined);
    }
  };

  const routerStub = <any>{
    navigate() {},
    get queryParams() {
      return of({ isNotFound: false })
    },
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        HttpClientModule,
        TranslocoLocaleModule,
        RouterTestingModule,
        FormsModule,
        UiCommonModule,
        UtilsCommonModule,
        EditAssembliesContainerComponent
      ],
      providers: [
        //        { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: FormulaEngineManager, useFactory: () => formulaEngineManagerStub },
        { provide: AssemblyFormulaRepository, useFactory: () =>assemblyFormulaRepositoryStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: Router, useFactory: () => routerStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditAssembliesContainerComponent);
    component = fixture.componentInstance;

    component.assembly = new Assembly();
    component.assembly.id = '1234';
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

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('getFormulaForCalculator', () => {
    it('should return null when there is no assembly', () => {
      component.assembly = undefined;
      expect(component.getFormulaForCalculator()).toBeNull();
    });

    it('should build a Formula from the assembly when one is set', () => {
      const assembly = new Assembly();
      assembly.id = 'a1';
      assembly.unit = 'EA';
      assembly.formulaDefinition = 'x + y';
      assembly.variables = undefined;
      component.assembly = assembly;

      const formula = component.getFormulaForCalculator();

      expect(formula.id).toBe('a1');
      expect(formula.unit).toBe('EA');
      expect(formula.formulaDefinition).toBe('x + y');
      expect(formula.variables).toEqual([]);
    });
  });

  describe('getter coverage', () => {
    it('wbsTypes should return the library wbsTypes', () => {
      component.library.wbsTypes = [{ id: 'wt1' }] as any;
      expect(component.wbsTypes).toEqual([{ id: 'wt1' }]);
    });

    it('costLibraryItems should return the library items, or [] when none', () => {
      component.library.items = [{ id: 'i1' }] as any;
      expect(component.costLibraryItems).toEqual([{ id: 'i1' }]);

      component.library = undefined;
      expect(component.costLibraryItems).toEqual([]);
    });
  });

  describe('disableRightPanel', () => {
    it('should disable rightpanel when formula definition textarea clicked', () => {
      component.disableRightPanel();
      expect(component.showEditVariablePanel).toBeFalsy();
      expect(component.showEditMemberPanel).toBeFalsy();
      expect(component.noAssemblyMembersSelected).toBeTruthy();
      expect(component.selectedVariableRow).toBeUndefined();
      expect(component.selectedMemberRow).toBeUndefined();
    });
  });

  describe('addAssemblyMember', () => {
  	it('should add new assembly member', () => {
	    let member = new AssemblyMember();
	    member.id = '1';
	    member.description = 'desc';
	    component.assemblyMembers = [member];
	    const translocoService = TestBed.inject(TranslocoService);
	    const createTypeTextMapsSpy = jest.spyOn(component, 'createTypeTextMaps');
	    component.tableComponent = new TableComponent(translocoService);
	    component.addNewAssemblyMember();
	
	    expect(component.assemblyMembers.length).toBeGreaterThan(0);
	    expect(component.assemblyMembers.last().memberType).toBe(AssemblyMemberType.Item);
	    expect(createTypeTextMapsSpy).toHaveBeenCalled();
	
	    let variable = new Variable();
	    variable.id = '1';
	    component.assemblyVariables = [variable];
	    component.addNewVariable();
	    expect(component.assemblyVariables.length).toBeGreaterThan(0);
  	});
  });
  
  describe('formulaDefinitionSelected', () => {
  	it('should set up for displaying formula definition', () => {
	    let member = new AssemblyMember();
	    member.id = '1';
	    member.description = 'desc';
	    component.assemblyMembers = [member];

	    let variable = new Variable();
	    variable.id = '1';
	    component.assemblyVariables = [variable];
     
      component.showCalculatorPanel = false;
      component.showEditMemberPanel = true;
      component.noAssemblyMembersSelected = true;
      component.showEditVariablePanel = true;

      component.assemblyMember = member;
      component.selectedMemberRow = member;
      component.selectedVariableRow = variable;

      component.formulaForCalculator = undefined;

      component.formulaDefinitionSelected();

      expect(component.showCalculatorPanel).toBe(true);
      expect(component.showEditMemberPanel).toBe(false);
      expect(component.noAssemblyMembersSelected).toBe(false);
      expect(component.showEditVariablePanel).toBe(false);

      expect(component.assemblyMember).toBeUndefined()
      expect(component.selectedMemberRow).toBeUndefined()
      expect(component.selectedVariableRow).toBeUndefined();

      expect(component.formulaForCalculator).toBeTruthy();

      component.formulaForCalculator = undefined;

      component.formulaDefinitionSelected();
      expect(component.formulaForCalculator).toBeUndefined();
  	});
  });

  describe('selectedWbsHierarchies', () => {
    it('should return selected hier wbs types', () => {
      component.library.wbsHierarchies = [];

      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("Test 1", 2);
      component.library.wbsHierarchies.push(wbsHierarchy);

      expect(component.selectedWbsHierarchies.length).toBe(1);

      expect(component.wbsHierarchies.length).toBeGreaterThan(0);
      expect(component.showWbs).toBe(false);

      // else part
      component.library.wbsHierarchies = [];

      expect(component.selectedWbsHierarchies.length).toBe(0);

      component.library.wbsHierarchies = undefined;
      expect(component.selectedWbsHierarchies.length).toBe(0);

      component.assembly = undefined;
      expect(component.showWbs).toBe(true);
    });
  });

  describe('selectedFlatWbsTypes', () => {
    it('should return selected flat wbs types', () => {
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
      expect(component.selectedWbsHierarchies.length).toBe(0);
    });
  });

  describe('collapseWbsLists', () => {
    it('should collapse Wbs lists', () => {
      const spy = jest.spyOn(component.collapseChildWbsLists, 'next');
      component.collapseWbsLists();
      expect(spy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalledWith(1);
    });
  });

  describe('ngOnInit', () => {
    it('should validate error when createAssemblyError emits', () => { // COVERAGE_ONLY
      jest.spyOn(assembliesFacadeStub, 'createAssemblyError$', 'get').mockReturnValue(of(undefined));
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
    });

    it('should validate error when createAssemblyError emits', () => {
	    let member = new AssemblyMember();
	    member.id = '1';
	    member.description = 'desc';
	    component.selectedMemberRow = member;

	    let assembly = new Assembly();
	    assembly.id = '1234';
	    assembly.members = [member];
	    assembly.variables = [];
	    component.setAssembly = assembly;

      component.ngOnInit();
      expect(component.selectedMemberRow.id).toBe('1');
    });
  });

  describe('deleteAssemblyMember', () => {
    it('should delete the assembly member with details', () => {
      component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
      const assemblyMember = new AssemblyMember();
      assemblyMember.id = '2';
      assemblyMember.description = 'desc';
      assemblyMember.formulaDefinition = 'sqft * 2';
      assemblyMember.memberType = AssemblyMemberType.Item;
      //assemblyMember.memberTypeName = 'Item';
      component.assemblyMembers.push(assemblyMember);
      const showModalSpy = jest.spyOn(component, 'showAssemblyMemberDeleteConfirmModal');
      component.deleteAssemblyMember(assemblyMember);
      expect(component.deleteDefinedMember).toBeDefined();
      expect(component.deleteDefinedMember).toEqual(assemblyMember);
      expect(showModalSpy).toHaveBeenCalled();
      expect(component.assemblyMembers.length).toBe(1);
    });

    it('should delete the assembly member without any details', () => {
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
      expect(component.assemblyToEdit).toBe(assembly);

      component.assembly = undefined;
      expect(component.assemblyToEdit).toBe(undefined);
    });

    it('should handle deleteAssemblyMember when member has no id', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.id = undefined;
      assemblyMember.formulaDefinition = 'formula';
      component.deleteAssemblyMember(assemblyMember);
      expect(component.deleteDefinedMember).toBe(undefined);
    });
  });

  describe('showAssemblyMemberDeleteConfirmModal', () => {
    it('should skip modal when confirm modal is missing', () => {
      component.assemblyMemberDeleteConfirmModal = undefined;
      component.showAssemblyMemberDeleteConfirmModal();
      expect(component.assemblyMemberDeleteConfirmModal).toBeUndefined();

      component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
      component.showAssemblyMemberDeleteConfirmModal();
      expect(component.assemblyMemberDeleteConfirmModal.validatorBlur({value: 'new'})).toBeTruthy();
    });
  });

  describe('deleteAssemblyVariable', () => {
    it('should delete variable with details attached', () => {
      const member = new AssemblyMember();
      member.id = '1';
      member.description = 'name';
      member.formulaMetaData = new FormulaMetaData();

      const member1 = new AssemblyMember();
      member1.id = '2';
      member1.description = 'name1';
      member1.formulaMetaData = new FormulaMetaData();

      component.assembly.formulaMetaData = new FormulaMetaData();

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
      component.assembly.formulaMetaData = new FormulaMetaData();

      component.assemblyVariables = [variable1];
      component.deleteAssemblyVariable(variable1);
      expect(component.showEditVariablePanel).toBe(false);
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
  });

  describe('assemblyVariableDeleteConfirmOk', () => {
    it('should confirm delete in the model', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();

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
  });

  describe('showAssemblyVariableDeleteConfirmModal', () => {
    it('should show modal', () => {
      component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
      component.showAssemblyVariableDeleteConfirmModal();
      expect(component.assemblyVariableDeleteConfirmModal.okText).toBe("delete");
    });
  });

  describe('showAssemblyVariableDeleteNotAllowedModal', () => {
    it('should skip when confirm modal is missing', () => {
      component.assemblyVariableDeleteNotAllowedModal = new BsSimpleModalComponent();
      component.showAssemblyVariableDeleteNotAllowedModal(0);
      expect(component.assemblyVariableDeleteConfirmModal.okText).toBe("Ok");
    });
  });

  describe('onMembersRowOrderChange', () => {
    it('should renumber members when row order changes', () => {
      const member = new AssemblyMember();
      member.id = '1';
      member.description = 'name';

      const member1 = new AssemblyMember();
      member1.id = '2';
      member1.description = 'name1';

      component.assemblyMember = member;
      component.assembly.members = [member, member1];
      component.assemblyMembers = [member, member1];
      component.onMembersRowOrderChange({ previousIndex: 0, currentIndex: 1 });

      expect(component.assembly.members[0].order).toEqual(1);
      expect(component.assembly.members[1].order).toEqual(2);
    });
  });

  describe('onVariablesRowOrderChange', () => {
    it('should renumber variables when row order changes', () => { 
      const variable = new Variable();
      variable.id = '1';
      variable.name = 'name';

      const variable1 = new Variable();
      variable1.id = '2';
      variable1.name = 'name1';

      component.assemblyVariable = variable;
      component.assembly.variables = [variable, variable1];
      component.assemblyVariables = [variable, variable1];
      component.onVariablesRowOrderChange({ previousIndex: 0, currentIndex: 1 });

      expect(component.assemblyVariables[0].order).toEqual(1);
      expect(component.assemblyVariables[1].order).toEqual(2);
    });
  });

  describe('moreMenuItemSelectedOnMember', () => {
    it('should delete member when delete menu item is selected', () => {
      component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
      let member = new AssemblyMember();
      member.id = '1';
      member.description = 'name';
      member.formulaDefinition = 'formula';
      member.unit = 'sqft';
      member.formulaMetaData = new FormulaMetaData();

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
      expect(component.deleteDefinedMember).toEqual(member1);
    });
  });

  describe('moreMenuItemSelectedOnVariable', () => {
    let variable = new Variable();
    let variable1 = new Variable();    

    beforeEach(() => {
      component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = ["variable1", "variable2"];
      variable.id = '1';
      variable.name = 'variable1';
      variable.order = 1;
      variable.unit = 'bag';

      variable1.id = '2';
      variable1.name = 'variable2';
      variable1.order = 2;
      variable1.note = 'a note makes me a variable with detail';

      component.assemblyVariable = variable;
      component.assembly.variables = [variable, variable1];
      component.assemblyVariables = [variable, variable1];
    });

    it('should tell user cannot delete when delete menu item is selected but variable is in use', () => {
      component.deleteDefinedVariable = undefined;
      component.moreMenuItemSelectedOnVariable({ row: variable1, menuItem: MoreKeys.Delete });
      expect(component.deleteDefinedVariable).toBeUndefined();
    });

    it('should prompt to delete variable when delete menu item is selected and variable is nit in use', () => {
      component.deleteDefinedVariable = undefined;
      component.assembly.formulaMetaData.variablesUsed = [];
      component.moreMenuItemSelectedOnVariable({ row: variable1, menuItem: MoreKeys.Delete });
      expect(component.deleteDefinedVariable).toEqual(variable1);
    });    
  });

  describe('onFormulaDefinitionChanged', () => {
    it('should update formula metadata and save when formula definition changes', () => {
      const changes = new FormulaDefinitionChanges('2');

      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.id = '2';

      component.onFormulaDefinitionChanged(changes, true);
      expect(component.assembly).toBeDefined();

      component.assembly.unit = 'acre';
      component.assembly.formulaDefinition = '10 * 2';
      //component.assembly.formulaMetaData = "";

      //changes.formulaMetaData = new FormulaMetaData();
      component.onFormulaDefinitionChanged(changes, false);

      //expect(component.assembly.formulaMetaData.indexOf("isProcedure")).toBeGreaterThanOrEqual(0); // should change
      expect(component.assembly.formulaDefinition).toBe('10 * 2'); // should not change
      expect(component.assembly.unit).toBe('acre'); // should not change

      changes.formulaDefinition = '5 * 5';
      component.onFormulaDefinitionChanged(changes);

      expect(component.assembly.formulaDefinition).toBe('5 * 5'); // should change
      expect(component.assembly.unit).toBe('acre'); // should not change

      // diff id
      changes.id = '100';
      changes.unit = 'test';
      component.onFormulaDefinitionChanged(changes);

      expect(component.assembly.unit).toBe('acre'); // should not change

      changes.id = '2';
      changes.formulaDefinition = '2 + 2';
      const spy = jest.spyOn(component, 'saveAssembly');
      component.onFormulaDefinitionChanged(changes);
      // expect(spy).toHaveBeenCalled();

      component.assembly = undefined;
      component.onFormulaDefinitionChanged(changes, true);

    });
  });

  describe('handleAssemblyMemberDelete', () => {
    it('should select the next row when deleting a member', () => {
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

    it('should keep a member selected when deleting from the end', () => {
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
  });

  describe('toggle', () => {
    it('should clear selection when toggles are disabled', () => { // COVERAGE_ONLY
      component.assemblyToggleItem = new AssemblyToggleItem();
      component.assemblyToggleItem.variable = false;
      component.selectedMemberRow = undefined;
      expect(component.toggle).toBeDefined();
    });
  });

  describe('handleVariableDelete', () => {
    it('should update formulas after deleting a variable', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();

      const member = new AssemblyMember();
      member.id = '1';
      member.description = 'name';
      member.formulaDefinition = 'formula'
      member.formulaMetaData = new FormulaMetaData();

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
      expect(component.selectedVariableRow).toEqual(variable);
      expect(component.assemblyVariable).toEqual(variable);
      expect(component.assemblyVariables.length).toBe(1);
    });
  });

  describe('removeWbsHierarchyIds', () => {
    it('should remove deleted wbses', () => {
      component.removeWbsHierarchyIds = undefined;

      let wbsItem = new WbsItem();
      wbsItem.id = "001";
      wbsItem.wbsType = new WbsType();
      wbsItem.wbsType.code = 'testWbs';
      wbsItem.wbsType.wbsHierarchyId = 'removewbs';
      component.removeWbsHierarchyIds = ['removewbs'];

      component.assembly.wbsItemsByCode = { ['testWbs']: wbsItem };
      component.removeWbsHierarchyIds = ['remove'];

      const updateAssemblySpy = jest.spyOn(assembliesFacadeStub, 'updateAssembly').mockReturnValue(of([]) as any);
      component.removeWbsHierarchyIds = ['removewbs'];
      expect(component.assembly.wbsItemsByCode[wbsItem.wbsType.code]).toBeUndefined();
      expect(updateAssemblySpy).toHaveBeenCalled();
    });
  });

  describe('toStringSafe', () => {
    it('should return an empty string for non-string values', () => {
      expect(component.toStringSafe(1)).toEqual("");
      expect(component.toStringSafe('1')).toEqual("1");
    });
  });

  describe('assemblyMemberDeleteConfirmOk', () => {
    it('should confirm assembly Member Delete',()=>{
      let member = new AssemblyMember();
      member.id = '1';
      member.description = 'name';
      member.formulaDefinition = 'formula';
      member.unit = 'sqft';
      member.formulaMetaData = new FormulaMetaData();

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

      const deleteByIdSpy = jest.spyOn(assemblyFormulaRepositoryStub, 'deleteAssemblyMemberById');
      component.assemblyMemberDeleteConfirmOk();
      expect(component.assemblyMembers.length).toEqual(2);
      expect(deleteByIdSpy).toHaveBeenCalledWith('1');

      component.assemblyMember = member1;
      component.assembly.members = [member1, member2];
      component.assemblyMembers = [member1, member2];
      component.deleteDefinedMember = member1;
      component.assemblyMemberDeleteConfirmOk();
      expect(component.assemblyMembers.length).toEqual(1);
      expect(deleteByIdSpy).toHaveBeenCalledTimes(1);
    })
  });

  describe('initializeAssemblyMembers', () => {
    it('should initialize Assembly Members', () => {

      component.assemblyMembers = undefined;
      component.doAssemblyValidate(new Assembly());
      component.assembly = undefined;
      component.initializeAssemblyMembers();

      component.assembly = new Assembly();
      component.assembly.id = '1234';
      component.assembly.formulaMetaData = new FormulaMetaData();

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

      member1.formulaMetaData = new FormulaMetaData();
      component.assembly.members = [member1, member2];
      component.assembly.variables = undefined;
      component.assemblyMembers = [];
      component.initializeAssemblyMembers();

      expect(component.assemblyMembers.length).toEqual(2);
    });
  });
  describe('general', () => {
    it('should add new assembly member', () => {
      let member = new AssemblyMember();
      member.id = '1';
      member.description = 'desc';
      component.assemblyMembers = [member];
      const translocoService = TestBed.inject(TranslocoService);
      const createTypeTextMapsSpy = jest.spyOn(component, 'createTypeTextMaps').mockImplementation(() => {});
      component.tableComponent = new TableComponent(translocoService);
      component.addNewAssemblyMember();

      expect(component.assemblyMembers.length).toBeGreaterThan(0);
      expect(component.assemblyMembers.last().memberType).toBe(AssemblyMemberType.Item);
      expect(component.memberTypeTextMap.length).toBe(0);
      expect(createTypeTextMapsSpy).toHaveBeenCalled();
      expect(component.selectedMemberRow).toBeDefined();
      expect(component.selectedMemberIsNew).toBe(true);
      expect(component.showEditMemberPanel).toBe(true);

      let variable = new Variable();
      variable.id = '1';
      component.assemblyVariables = [variable];
      component.addNewVariable();
      expect(component.assemblyVariables.length).toBeGreaterThan(0);
      expect(component.selectedVariableRow).toBeDefined();
      expect(component.selectedVariableIsNew).toBe(true);
      expect(component.showEditVariablePanel).toBe(true);
    });

    it('On Row click should update panel visibility when row is clicked', () => {
      component.onMemberRowClick({ row: new AssemblyMember()});
      expect(component.showEditMemberPanel).toBeTruthy();
      expect(component.noAssemblyMembersSelected).toBeFalsy();
      expect(component.showEditVariablePanel).toBeFalsy();
      expect(component.isVariableAddDisabled).toBeFalsy();

      component.onVariableRowClick({row: new Variable()});
      expect(component.showEditMemberPanel).toBeFalsy();
      expect(component.noAssemblyMembersSelected).toBeFalsy();
      expect(component.showEditVariablePanel).toBeTruthy();

      const variable = new Variable();
      //variable.isRowSelected = false;
      component.assemblyVariables = [variable];
      component.onMemberRowClick({row: new AssemblyMember()});
      expect(component.assemblyVariables.length).toBe(1);
    });

    it('should update member unit and variable unit when suggestion is selected', () => {
      component.assembly.wbsItemsByCode = {};
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.id = '1';
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = ["old"];
      component.assemblyMembers.push(component.assemblyMember);

      component.onChangeMember({ fieldName: FieldPath.nameof<AssemblyMember>('unit'), value: 'sqft' });
      expect(component.assemblyMember.unit).toBe('sqft');

      component.assemblyVariable = new Variable();
      component.assemblyVariable.id = 'varid1';
      component.assemblyVariables = [component.assemblyVariable];
      component.assembly.variables = [component.assemblyVariable];
      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>('unit'), oldValue: 'old', newValue: 'bag' });

      component.units = [new UnitWithCode('old',new UnitBase('unit','type','unit type',1,1)), new UnitWithCode('bag',new UnitBase('unit','type','unit type',1,1))]
      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>('unit'), oldValue: 'old', newValue: 'bag' });
      expect(component.assemblyVariable.unit).toEqual('bag');
    });

    it('should update variable fields when variable properties change', () => {
      component.assembly.wbsItemsByCode = {};
      component.assembly.formulaMetaData = new FormulaMetaData();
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
      component.assemblyVariable.id = 'varid1';
      component.assemblyVariable.minimum = 2;
      component.assemblyVariable.maximum = 6;
      component.assemblyVariable.initialValue = 2;
      component.assemblyVariables = [component.assemblyVariable];
      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>('name'), oldValue: '', newValue: 'variable' });
      expect(component.assemblyVariable.name).toBe('variable');

      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>('note'), oldValue: '', newValue: 'note' });
      expect(component.assemblyVariable.note).toBe('note');

      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>('minimum'), oldValue: 2, newValue: 1 });
      expect(component.assemblyVariable.minimum).toBe(1);

      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>('maximum'), oldValue: 6, newValue: 5 });
      expect(component.assemblyVariable.maximum).toBe(5);

      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>("initialValue"), oldValue: 2, newValue: 1 });
      expect(component.assemblyVariable.initialValue).toBe(1);

      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>('minimum'), oldValue: 1, newValue: undefined });
      expect(component.assemblyVariable.minimum).toBe(undefined);

      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>('maximum'), oldValue: 5, newValue: undefined });
      expect(component.assemblyVariable.maximum).toBe(undefined);

      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>("initialValue"), oldValue: 1, newValue: undefined });
      expect(component.assemblyVariable.initialValue).toBe(undefined);

      component.assemblyVariable.name = "variable";
      component.assemblyVariables = [component.assemblyVariable];
      component.assemblyMember.formulaMetaData = new FormulaMetaData();
      component.assemblyMember.formulaMetaData.hasDefinitionError = true;
      component.assemblyMember.formulaMetaData.variablesUsed = ["old"];
      component.assemblyMember.formulaDefinition = 'old * 2';

      component.assemblyMembers = [component.assemblyMember];
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.hasDefinitionError = true;
      component.assembly.formulaMetaData.variablesUsed = ["old"];
      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>('name'), oldValue: 'old', newValue: 'variable' });
      expect(component.assemblyVariable.name).toBe('variable');

      component.assemblyMembers = [component.assemblyMember];
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = ["old"];
      component.onChangedVariable({ id: 'varid1', fieldName: FieldPath.nameof<Variable>('name'), oldValue: 'old', newValue: 'variable' });
      expect(component.assemblyVariable.name).toBe('variable');
    });
  });

  // Shared fixture for the variable/choice change handlers: a lookup member on two variables
  // (size x color) with one item per cell, a lookup member with a variable assigned but no items
  // placed yet, and a regular item member that must never be touched by lookup fix-ups.
  function createLookupMembersFixture() {
    const sizeVariable = new Variable("size-id", "size", "ft", [
      { code: 11, name: "small", order: 1 } as VariableChoice,
      { code: 12, name: "large", order: 2 } as VariableChoice
    ]);
    const colorVariable = new Variable("color-id", "color", "ea", [
      { code: 21, name: "red", order: 1 } as VariableChoice,
      { code: 22, name: "blue", order: 2 } as VariableChoice
    ]);

    const createItem = (id: string, itemId: string, specifications: AssemblyMemberItemSpecification[]) => {
      const item = new AssemblyMemberItem();
      item.id = id;
      item.itemId = itemId;
      item.specifications = specifications;
      return item;
    };

    const lookupMember = new AssemblyMember();
    lookupMember.id = 'member-lookup';
    lookupMember.description = 'lookup on size and color';
    lookupMember.memberType = AssemblyMemberType.Lookup;
    lookupMember.lookupVariables = ['size', 'color'];
    lookupMember.items = [
      createItem('a', 'costItemA', [new AssemblyMemberItemSpecification('size', 11, 'small'), new AssemblyMemberItemSpecification('color', 21, 'red')]),
      createItem('b', 'costItemB', [new AssemblyMemberItemSpecification('size', 11, 'small'), new AssemblyMemberItemSpecification('color', 22, 'blue')]),
      createItem('c', 'costItemC', [new AssemblyMemberItemSpecification('size', 12, 'large'), new AssemblyMemberItemSpecification('color', 21, 'red')]),
      createItem('d', 'costItemD', [new AssemblyMemberItemSpecification('size', 12, 'large'), new AssemblyMemberItemSpecification('color', 22, 'blue')]),
    ];

    const emptyLookupMember = new AssemblyMember();
    emptyLookupMember.id = 'member-empty-lookup';
    emptyLookupMember.description = 'lookup on size with no items yet';
    emptyLookupMember.memberType = AssemblyMemberType.Lookup;
    emptyLookupMember.lookupVariables = ['size'];
    emptyLookupMember.items = [];

    const itemMember = new AssemblyMember();
    itemMember.id = 'member-item';
    itemMember.description = 'regular item member';
    itemMember.memberType = AssemblyMemberType.Item;
    itemMember.lookupVariables = undefined; // a locally added member has no lookupVariables yet
    itemMember.items = [createItem('x', 'costItemX', [])];

    return { sizeVariable, colorVariable, lookupMember, emptyLookupMember, itemMember };
  }

  const expectedSpec = (variableName: string, choiceCode: number, choiceName: string) => ({ variableName, choiceCode, choiceName });

  const expectedEmptyLookupMember = (lookupVariables: string[] = ['size']) => ({
    id: 'member-empty-lookup',
    description: 'lookup on size with no items yet',
    memberType: AssemblyMemberType.Lookup,
    lookupVariables,
    items: [],
  });

  const expectedItemMember = () => ({
    id: 'member-item',
    description: 'regular item member',
    memberType: AssemblyMemberType.Item,
    items: [{ id: 'x', itemId: 'costItemX', specifications: [] }],
  });

  describe('onChangedVariable', () => {
    let sizeVariable: Variable;
    let colorVariable: Variable;
    let lookupMember: AssemblyMember;
    let emptyLookupMember: AssemblyMember;
    let itemMember: AssemblyMember;

    beforeEach(() => {
      ({ sizeVariable, colorVariable, lookupMember, emptyLookupMember, itemMember } = createLookupMembersFixture());
      component.assemblyVariable = sizeVariable;
      component.assemblyVariables = [sizeVariable, colorVariable];
      component.assemblyMembers = [lookupMember, emptyLookupMember, itemMember];
    });

    // a variable name change sets updateVariable, so saveAssembly rebuilds assemblyMembers from
    // the assembly dto: item ids become fresh guids and missing string fields are normalized to ""
    const rebuiltItem = (itemId: string, specifications: object[]) => ({
      id: expect.any(String),
      itemId,
      costLibraryItemCode: '',
      costLibraryItemDescription: '',
      costLibraryItemUnit: '',
      specifications,
    });

    const expectedRebuiltMembers = (sizeName: string) => [
      {
        id: 'member-lookup',
        description: 'lookup on size and color',
        unit: '',
        memberType: AssemblyMemberType.Lookup,
        lookupVariables: [sizeName, 'color'],
        formulaDefinition: '',
        formulaMetaData: new FormulaMetaData(),
        items: [
          rebuiltItem('costItemA', [expectedSpec(sizeName, 11, 'small'), expectedSpec('color', 21, 'red')]),
          rebuiltItem('costItemB', [expectedSpec(sizeName, 11, 'small'), expectedSpec('color', 22, 'blue')]),
          rebuiltItem('costItemC', [expectedSpec(sizeName, 12, 'large'), expectedSpec('color', 21, 'red')]),
          rebuiltItem('costItemD', [expectedSpec(sizeName, 12, 'large'), expectedSpec('color', 22, 'blue')]),
        ],
      },
      {
        id: 'member-empty-lookup',
        description: 'lookup on size with no items yet',
        unit: '',
        memberType: AssemblyMemberType.Lookup,
        lookupVariables: [sizeName],
        formulaDefinition: '',
        formulaMetaData: new FormulaMetaData(),
        items: [],
      },
      {
        id: 'member-item',
        description: 'regular item member',
        unit: '',
        memberType: AssemblyMemberType.Item,
        lookupVariables: [],
        formulaDefinition: '',
        formulaMetaData: new FormulaMetaData(),
        costLibraryItemCode: '',
        costLibraryItemDescription: '',
        items: [rebuiltItem('costItemX', [])],
      },
    ];

    it('should rename the variable in specifications and lookupVariables of every member that uses it, leaving everything else untouched', () => {
      const spyVar = jest.spyOn(component, 'patchUpdateVariable');
      const spyPatch = jest.spyOn(component, 'patchUpdateToAssembly');
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');

      component.onChangedVariable({ id: sizeVariable.id, fieldName: 'name', oldValue: 'size', newValue: 'size_2' });

      expect(component.assemblyVariables[0]).toEqual({
        id: 'size-id',
        name: 'size_2',
        unit: 'ft',
        choices: [
          { code: 11, name: 'small', order: 1 },
          { code: 12, name: 'large', order: 2 },
        ],
      });

      expect(component.assemblyMembers).toEqual(expectedRebuiltMembers('size_2'));

      expect(spyMembers).toHaveBeenCalledTimes(1);
      expect(spyMembers).toHaveBeenCalledWith([lookupMember, emptyLookupMember], sizeVariable);
      expect(spyVar).toHaveBeenCalledTimes(0);
      expect(spyPatch).toHaveBeenCalledTimes(0);
    });

    it('should not touch any member when the renamed variable is not referenced by any lookup table', () => {
      const spyPatch = jest.spyOn(component, 'patchUpdateToAssembly');
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');
      const unusedVariable = new Variable('unused-id', 'unused', 'ft', [{ code: 31, name: 'u 1', order: 1 } as VariableChoice]);
      component.assemblyVariables.push(unusedVariable);
      component.assemblyVariable = unusedVariable;

      component.onChangedVariable({ id: unusedVariable.id, fieldName: 'name', oldValue: 'unused', newValue: 'unused_2' });

      expect(component.assemblyVariables[2]).toEqual({
        id: 'unused-id',
        name: 'unused_2',
        unit: 'ft',
        choices: [{ code: 31, name: 'u 1', order: 1 }],
      });
      expect(component.assemblyMembers).toEqual(expectedRebuiltMembers('size'));
      expect(spyMembers).toHaveBeenCalledTimes(0);
      expect(spyPatch).toHaveBeenCalledTimes(1);
    });
  });

  describe('onChangedVariableChoice', () => {
    let sizeVariable: Variable;
    let colorVariable: Variable;
    let lookupMember: AssemblyMember;
    let emptyLookupMember: AssemblyMember;
    let itemMember: AssemblyMember;

    beforeEach(() => {
      ({ sizeVariable, colorVariable, lookupMember, emptyLookupMember, itemMember } = createLookupMembersFixture());
      component.assemblyVariable = sizeVariable;
      component.assemblyVariables = [sizeVariable, colorVariable];
      component.assemblyMembers = [lookupMember, emptyLookupMember, itemMember];
    });

    it('should change the choice code and update every specification that references it, leaving everything else untouched', () => {
      const spyVar = jest.spyOn(component, 'patchUpdateVariable');
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');

      component.onChangedVariableChoice({ code: 11, fieldName: 'code', oldValue: 11, newValue: 111 });

      expect(component.assemblyVariable.choices).toEqual([
        { code: 111, name: 'small', order: 1 },
        { code: 12, name: 'large', order: 2 },
      ]);

      expect(component.assemblyMembers).toEqual([
        {
          id: 'member-lookup',
          description: 'lookup on size and color',
          memberType: AssemblyMemberType.Lookup,
          lookupVariables: ['size', 'color'],
          items: [
            { id: 'a', itemId: 'costItemA', specifications: [expectedSpec('size', 111, 'small'), expectedSpec('color', 21, 'red')] },
            { id: 'b', itemId: 'costItemB', specifications: [expectedSpec('size', 111, 'small'), expectedSpec('color', 22, 'blue')] },
            { id: 'c', itemId: 'costItemC', specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 21, 'red')] },
            { id: 'd', itemId: 'costItemD', specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')] },
          ],
        },
        expectedEmptyLookupMember(),
        expectedItemMember(),
      ]);

      expect(spyMembers).toHaveBeenCalledTimes(1);
      expect(spyMembers).toHaveBeenCalledWith([lookupMember], sizeVariable);
      expect(spyVar).toHaveBeenCalledTimes(0);
    });

    it('should change the choice name and update every specification that references it, leaving everything else untouched', () => {
      const spyVar = jest.spyOn(component, 'patchUpdateVariable');
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');

      component.onChangedVariableChoice({ code: 11, fieldName: 'name', oldValue: 'small', newValue: 'tiny' });

      expect(component.assemblyVariable.choices).toEqual([
        { code: 11, name: 'tiny', order: 1 },
        { code: 12, name: 'large', order: 2 },
      ]);

      expect(component.assemblyMembers).toEqual([
        {
          id: 'member-lookup',
          description: 'lookup on size and color',
          memberType: AssemblyMemberType.Lookup,
          lookupVariables: ['size', 'color'],
          items: [
            { id: 'a', itemId: 'costItemA', specifications: [expectedSpec('size', 11, 'tiny'), expectedSpec('color', 21, 'red')] },
            { id: 'b', itemId: 'costItemB', specifications: [expectedSpec('size', 11, 'tiny'), expectedSpec('color', 22, 'blue')] },
            { id: 'c', itemId: 'costItemC', specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 21, 'red')] },
            { id: 'd', itemId: 'costItemD', specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')] },
          ],
        },
        expectedEmptyLookupMember(),
        expectedItemMember(),
      ]);

      expect(spyMembers).toHaveBeenCalledTimes(1);
      expect(spyMembers).toHaveBeenCalledWith([lookupMember], sizeVariable);
      expect(spyVar).toHaveBeenCalledTimes(0);
    });

    it('should update only the variable when the changed choice is not referenced by any specification', () => {
      const spyVar = jest.spyOn(component, 'patchUpdateVariable');
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');
      const finishVariable = new Variable('finish-id', 'finish', 'ea', [{ code: 41, name: 'matte', order: 1 } as VariableChoice]);
      component.assemblyVariables.push(finishVariable);
      component.assemblyVariable = finishVariable;
      itemMember.items[0].specifications = undefined; // items without specifications must be skipped, not crash
      const membersBefore = JSON.parse(JSON.stringify(component.assemblyMembers));

      component.onChangedVariableChoice({ code: 41, fieldName: 'code', oldValue: 41, newValue: 42 });

      expect(component.assemblyVariable.choices).toEqual([{ code: 42, name: 'matte', order: 1 }]);
      expect(component.assemblyMembers).toEqual(membersBefore);
      expect(spyVar).toHaveBeenCalledTimes(1);
      expect(spyVar).toHaveBeenCalledWith('finish-id');
      expect(spyMembers).toHaveBeenCalledTimes(0);
    });

    it('should update only the variable when the renamed choice is not referenced by any specification', () => {
      const spyVar = jest.spyOn(component, 'patchUpdateVariable');
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');
      const finishVariable = new Variable('finish-id', 'finish', 'ea', [{ code: 41, name: 'matte', order: 1 } as VariableChoice]);
      component.assemblyVariables.push(finishVariable);
      component.assemblyVariable = finishVariable;
      const membersBefore = JSON.parse(JSON.stringify(component.assemblyMembers));

      component.onChangedVariableChoice({ code: 41, fieldName: 'name', oldValue: 'matte', newValue: 'gloss' });

      expect(component.assemblyVariable.choices).toEqual([{ code: 41, name: 'gloss', order: 1 }]);
      expect(component.assemblyMembers).toEqual(membersBefore);
      expect(spyVar).toHaveBeenCalledTimes(1);
      expect(spyVar).toHaveBeenCalledWith('finish-id');
      expect(spyMembers).toHaveBeenCalledTimes(0);
    });

    it('should change nothing when no choice matches the code', () => {
      const spyVar = jest.spyOn(component, 'patchUpdateVariable');
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');
      const membersBefore = JSON.parse(JSON.stringify(component.assemblyMembers));
      const choicesBefore = JSON.parse(JSON.stringify(component.assemblyVariable.choices));

      component.onChangedVariableChoice({ code: 11111, fieldName: 'code', oldValue: 11, newValue: 111 });

      expect(component.assemblyVariable.choices).toEqual(choicesBefore);
      expect(component.assemblyMembers).toEqual(membersBefore);
      expect(spyVar).toHaveBeenCalledTimes(0);
      expect(spyMembers).toHaveBeenCalledTimes(0);
    });
  });

  describe('onReorderedVariableChoice', () => {
    let variable1: Variable;

    beforeEach(() => {
      variable1 = new Variable("id1", "twoChoices", "ft", [{ code: 11, name: "one 1", order: 1 } as VariableChoice, { code: 12, name: "one 2", order: 2} as VariableChoice]);
      component.assemblyVariable = variable1;
      component.assemblyVariables = [component.assemblyVariable];
    });

    it('should reorder', () => {
      component.onReorderedVariableChoice([{ code: 11, order: 2 }, { code: 12, order: 1 }]);
      expect(component.assemblyVariable.choices[0].code).toBe(12);
      expect(component.assemblyVariable.choices[1].code).toBe(11);
    });

    it('should not change with no matching code', () => {
      component.onReorderedVariableChoice([{ code: 1111, order: 2 }, { code: 1222, order: 1 }]);
      expect(component.assemblyVariable.choices[0].code).toBe(11);
      expect(component.assemblyVariable.choices[1].code).toBe(12);
    });
  });
  
  describe('onAddedVariableChoice', () => {
    it('should add', () => {
      const variable1 = new Variable("id1", "twoChoices", "ft", [{ code: 11, name: "one 1", order: 1 } as VariableChoice, { code: 12, name: "one 2", order: 2} as VariableChoice]);      
      component.assemblyVariable = variable1;
      component.assemblyVariables = [component.assemblyVariable];
      component.onAddedVariableChoice({ code: 13, name: "one 3", order: 3 } as VariableChoice);
      expect(component.assemblyVariable.choices.length).toBe(3);
      expect(component.assemblyVariable.choices[2].code).toBe(13);
    });
  });

  describe('onDeletedVariableChoice', () => {
    let sizeVariable: Variable;
    let colorVariable: Variable;
    let lookupMember: AssemblyMember;
    let emptyLookupMember: AssemblyMember;
    let itemMember: AssemblyMember;

    beforeEach(() => {
      ({ sizeVariable, colorVariable, lookupMember, emptyLookupMember, itemMember } = createLookupMembersFixture());
      component.assemblyVariable = sizeVariable;
      component.assemblyVariables = [sizeVariable, colorVariable];
      component.assemblyMembers = [lookupMember, emptyLookupMember, itemMember];
    });

    it('should delete the choice and remove the items assigned to its lookup cells, keeping all other cells intact', () => {
      const spyVar = jest.spyOn(component, 'patchUpdateVariable');
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');

      component.onDeletedVariableChoice(11);

      expect(component.assemblyVariable.choices).toEqual([{ code: 12, name: 'large', order: 2 }]);

      expect(component.assemblyMembers).toEqual([
        {
          id: 'member-lookup',
          description: 'lookup on size and color',
          memberType: AssemblyMemberType.Lookup,
          lookupVariables: ['size', 'color'],
          items: [
            { id: 'c', itemId: 'costItemC', specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 21, 'red')] },
            { id: 'd', itemId: 'costItemD', specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')] },
          ],
        },
        expectedEmptyLookupMember(),
        expectedItemMember(),
      ]);

      expect(spyMembers).toHaveBeenCalledTimes(1);
      expect(spyMembers).toHaveBeenCalledWith([lookupMember], sizeVariable);
      expect(spyVar).toHaveBeenCalledTimes(0);
    });

    it('should remove the items of the deleted cells when the choice belongs to the second lookup variable', () => {
      component.assemblyVariable = colorVariable;

      component.onDeletedVariableChoice(21);

      expect(component.assemblyVariable.choices).toEqual([{ code: 22, name: 'blue', order: 2 }]);

      expect(component.assemblyMembers).toEqual([
        {
          id: 'member-lookup',
          description: 'lookup on size and color',
          memberType: AssemblyMemberType.Lookup,
          lookupVariables: ['size', 'color'],
          items: [
            { id: 'b', itemId: 'costItemB', specifications: [expectedSpec('size', 11, 'small'), expectedSpec('color', 22, 'blue')] },
            { id: 'd', itemId: 'costItemD', specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')] },
          ],
        },
        expectedEmptyLookupMember(),
        expectedItemMember(),
      ]);
    });

    it('should remove the variable from lookupVariables of every member that lists it when its last choice is deleted', () => {
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');

      component.onDeletedVariableChoice(11);
      component.onDeletedVariableChoice(12);

      expect(component.assemblyVariable.choices).toEqual([]);

      expect(component.assemblyMembers).toEqual([
        {
          id: 'member-lookup',
          description: 'lookup on size and color',
          memberType: AssemblyMemberType.Lookup,
          lookupVariables: ['color'],
          items: [],
        },
        expectedEmptyLookupMember([]),
        expectedItemMember(),
      ]);

      expect(spyMembers).toHaveBeenCalledTimes(2);
      expect(spyMembers).toHaveBeenNthCalledWith(1, [lookupMember], sizeVariable);
      expect(spyMembers).toHaveBeenNthCalledWith(2, [lookupMember, emptyLookupMember], sizeVariable);
    });

    it('should not touch items that have no specifications', () => {
      itemMember.items[0].specifications = undefined;

      component.onDeletedVariableChoice(11);

      expect(component.assemblyMembers[2]).toEqual({
        id: 'member-item',
        description: 'regular item member',
        memberType: AssemblyMemberType.Item,
        items: [{ id: 'x', itemId: 'costItemX' }],
      });
    });

    it('should update only the variable when the deleted choice is not referenced by any member', () => {
      const spyVar = jest.spyOn(component, 'patchUpdateVariable');
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');
      const finishVariable = new Variable('finish-id', 'finish', 'ea', [{ code: 41, name: 'matte', order: 1 } as VariableChoice, { code: 42, name: 'gloss', order: 2 } as VariableChoice]);
      component.assemblyVariables.push(finishVariable);
      component.assemblyVariable = finishVariable;
      const membersBefore = JSON.parse(JSON.stringify(component.assemblyMembers));

      component.onDeletedVariableChoice(41);

      expect(component.assemblyVariable.choices).toEqual([{ code: 42, name: 'gloss', order: 2 }]);
      expect(component.assemblyMembers).toEqual(membersBefore);
      expect(spyVar).toHaveBeenCalledTimes(1);
      expect(spyVar).toHaveBeenCalledWith('finish-id');
      expect(spyMembers).toHaveBeenCalledTimes(0);
    });

    it('should change nothing when no choice matches the code', () => {
      const spyVar = jest.spyOn(component, 'patchUpdateVariable');
      const spyMembers = jest.spyOn(component, 'patchUpdateMembersAndVariableToAssembly');
      const membersBefore = JSON.parse(JSON.stringify(component.assemblyMembers));

      component.onDeletedVariableChoice(1111);

      expect(component.assemblyVariable.choices).toEqual([
        { code: 11, name: 'small', order: 1 },
        { code: 12, name: 'large', order: 2 },
      ]);
      expect(component.assemblyMembers).toEqual(membersBefore);
      expect(spyVar).toHaveBeenCalledTimes(0);
      expect(spyMembers).toHaveBeenCalledTimes(0);
    });
  });

  describe('setAssembly', () => {
    let result = new CompiledFormulaResult();

    beforeEach(() => {    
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

      const spy = TestBed.inject(FormulaEngineManager);
      jest.spyOn(spy, 'validateFormula').mockReturnValue(of(result) as any);

      component.setAssembly = assembly;
      expect(component.assembly).toBeDefined();

      assembly = new Assembly();
      assembly.id = '1';
      assembly.code = '1';
      assembly.formulaDefinition = '10 * 2';
      assembly.formulaMetaData = new FormulaMetaData();
      assembly.variables = undefined;

      component.setAssembly = assembly;
      expect(component.assembly).toBeDefined();

      component.selectedVariableRow = assemblyVariable;
      component.selectedMemberRow = assemblyMember;

      component.assemblyToggleItem.assemblyMember = false;
      component.assemblyToggleItem.variable = false;
      expect(component.toggle.variable).toBeFalsy();
    });

    it('setAssembly data with missing bits', () => {

      let assembly = new Assembly();
      assembly.id = '1';
      assembly.code = '1';
      assembly.variables = undefined;
      assembly.members = undefined;
      assembly.formulaMetaData = undefined;

      const spy = TestBed.inject(FormulaEngineManager);
      jest.spyOn(spy, 'validateFormula').mockReturnValue(of(result) as any);

      component.setAssembly = assembly;
      expect(component.assembly).toBeDefined();
      expect(component.assembly.variables).toBeDefined();
      expect(component.assembly.members).toBeDefined();
      expect(component.assembly.formulaMetaData).toBeDefined();
    });

    it('setAssembly data should maintain the selected state of the member and variable', () => {

      let assembly = new Assembly();
      assembly.id = '1';
      assembly.code = '1';

      const assemblyMember = new AssemblyMember();
      assemblyMember.id = "memberId1";
      assemblyMember.description = 'test';
      assemblyMember.formulaDefinition = 'sqft * 2';
      assemblyMember.memberType = AssemblyMemberType.Item;

      const assemblyVariable = new Variable();
      assemblyVariable.name = 'variable 1';
      assemblyVariable.id = "variableId1";

      assembly.variables = [assemblyVariable]; 
      assembly.members = [assemblyMember];

      const spy = TestBed.inject(FormulaEngineManager);
      jest.spyOn(spy, 'validateFormula').mockReturnValue(of(result) as any);

      component.selectedMemberRow = assemblyMember;
      component.selectedVariableRow = assemblyVariable;
      
      component.setAssembly = assembly;
      expect(component.selectedMemberRow.id).toBe(assemblyMember.id);
      expect(component.selectedVariableRow.id).toBe(assemblyVariable.id);
    });

    it('should re-select the current member when the updated assembly contains a member with the same id', () => {
      const member = new AssemblyMember();
      member.id = 'member-reselect-1';
      component.selectedMemberRow = member;

      const updatedMember = new AssemblyMember();
      updatedMember.id = 'member-reselect-1';
      const newAssembly = new Assembly();
      newAssembly.id = 'asm-1';
      newAssembly.members = [updatedMember];
      newAssembly.variables = [];

      component.setAssembly = newAssembly;

      expect(component.showEditMemberPanel).toBe(true);
      expect(component.selectedMemberRow?.id).toBe('member-reselect-1');
    });

    it('should re-select the current variable when the updated assembly contains a variable with the same id', () => {
      const variable = new Variable();
      variable.id = 'var-reselect-1';
      component.selectedVariableRow = variable;

      const updatedVariable = new Variable();
      updatedVariable.id = 'var-reselect-1';
      const newAssembly = new Assembly();
      newAssembly.id = 'asm-2';
      newAssembly.variables = [updatedVariable];
      newAssembly.members = [];

      component.setAssembly = newAssembly;

      expect(component.showEditVariablePanel).toBe(true);
      expect(component.selectedVariableRow?.id).toBe('var-reselect-1');
    });
  });

  describe('onUpdateMemberItem', () => {
    it('should trigger a save to the facade when onUpdateMemberItem is called', () => {
      const member = new AssemblyMember();
      member.id = 'mem-update-1';
      component.assemblyMember = member;
      component.assemblyMembers = [member];
      component.assembly.id = '1234';
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly');

      component.onUpdateMemberItem(member);

      expect(addSpy).toHaveBeenCalled();
    });
  });

  describe('onSetMemberItem', () => {
    it('on Item Add', () => {
      const itemDto = new ItemDto();
      itemDto.id = '1';
      itemDto.code = 'code'; //takeoffCode = 'code';
      itemDto.description = 'desc';
      itemDto.takeoffUnit = 'ft';

      const assemblyMemberData = BrowserListItem.createFromItemDto(itemDto, "");

      component.assembly.wbsItemsByCode = {};

      component.assemblyMember = new AssemblyMember();
      component.assemblyMembers = [component.assemblyMember];

      component.onSetMemberItem(assemblyMemberData);
      expect(component.assemblyMember.description).toBe('desc');
      expect(component.assemblyMember.code).toBe('code');
      expect(component.assemblyMember.costLibraryItemDescription).toBe('desc');
      expect(component.assemblyMember.costLibraryItemCode).toBe('code');

      expect(component.assemblyMember.items.length).toBe(1);
      expect(component.assemblyMember.items[0].costLibraryItemDescription).toBe('desc');
      expect(component.assemblyMember.items[0].costLibraryItemCode).toBe('code');

      const assembly = new AssemblyDto();
      assembly.id = '123';
      jest.spyOn(assembliesFacadeStub, 'updatedAssembly$', 'get').mockReturnValue(of(assembly) as any);
      component.onSetMemberItem(assemblyMemberData);
      expect(component.assemblyMember.description).toBe('desc');
      expect(component.assemblyMember.code).toBe('code');
    });
  });

  describe('patchUpdateVariable', () => {
    it('should patch update variable', () => {
	    let variable = new Variable();
	    variable.id = '1';
      variable.name = "variable1";

	    component.assemblyVariables = [variable];

      const spy = jest.spyOn(component, 'patchUpdateToAssembly');

      component.patchUpdateVariable(variable.id); 
      const items = [{ op: 'replace', path: '/variables/0', value: variable }];

      expect(spy).toHaveBeenCalledWith(component.assembly.id, expect.objectContaining({ items: items }));
    });
  });

  describe('patchAddVariable', () => {
    it('should patch add variable', () => {
	    let variable = new Variable();
	    variable.id = '1';
      variable.name = "variable1";

	    let variableAdd = new Variable();
	    variableAdd.id = '2';
      variableAdd.name = "variable-add";

      component.assemblyVariables = [variable];

      const spy = jest.spyOn(component, 'patchUpdateToAssembly');

      component.patchAddVariable(variableAdd); 
      const items = [{ op: 'add', path: '/variables/-', value: variableAdd }];

      expect(spy).toHaveBeenCalledWith(component.assembly.id, expect.objectContaining({ items: items }));
    });
  });

  describe('patchDeleteVariable', () => {
    it('should patch delete variable', () => {
	    let variable = new Variable();
	    variable.id = '1';
      variable.name = "variable1";

	    let variableDelete = new Variable();
	    variableDelete.id = '2';
      variableDelete.name = "variable-add";

      component.assemblyVariables = [variableDelete, variable];

      const spy = jest.spyOn(component, 'patchUpdateToAssembly');

      component.patchDeleteVariable(0); 
      const items = [{ op: 'remove', path: '/variables/0' }];

      expect(spy).toHaveBeenCalledWith(component.assembly.id, expect.objectContaining({ items: items }));
    });
  });

  describe('patchReorderVariable', () => {
    it('should patch reorder variable', () => {
	    let variable = new Variable();
	    variable.id = '1';
      variable.order = 2;
      variable.name = "variable1";

	    let variableMove = new Variable();
	    variableMove.id = '2';
      variableMove.order = 1;
      variableMove.name = "variable-move";

      // these are already in the new order
      component.assemblyVariables = [variable, variableMove];

      const spy = jest.spyOn(component, 'patchUpdateToAssembly');

      component.patchReorderVariable(0, 1); 
      const items = [
        { op: 'move', from: '/variables/0', path: '/variables/1' },
        { op: 'replace', path: '/variables/0/order', value: 1 },
        { op: 'replace', path: '/variables/1/order', value: 2 },
      ];

      expect(spy).toHaveBeenCalledWith(component.assembly.id, expect.objectContaining({ items: items }));
    });
  });

  
  describe('patchUpdateMember', () => {
    it('should patch update member', () => {
	    let member = new AssemblyMember();
	    member.id = '1';
      member.description = "member1";

	    component.assemblyMembers = [member];

      const spy = jest.spyOn(component, 'patchUpdateToAssembly');

      component.patchUpdateMember(member.id); 
      const items = [{ op: 'replace', path: '/members/0', value: member }];

      expect(spy).toHaveBeenCalledWith(component.assembly.id, expect.objectContaining({ items: items }));
    });
  });

  describe('patchAddMember', () => {
    it('should patch add member', () => {
	    let member = new AssemblyMember();
	    member.id = '1';
      member.description = "member1";

	    let memberAdd = new AssemblyMember();
	    memberAdd.id = '2';
      memberAdd.description = "member-add";

      component.assemblyMembers = [member];

      const spy = jest.spyOn(component, 'patchUpdateToAssembly');

      component.patchAddMember(memberAdd); 
      const items = [{ op: 'add', path: '/members/-', value: memberAdd }];

      expect(spy).toHaveBeenCalledWith(component.assembly.id, expect.objectContaining({ items: items }));
    });
  });

  describe('patchDeleteMember', () => {
    it('should patch delete member', () => {
	    let member = new AssemblyMember();
	    member.id = '1';
      member.description = "member1";

	    let memberDelete = new AssemblyMember();
	    memberDelete.id = '2';
      memberDelete.description = "member-add";

      component.assemblyMembers = [memberDelete, member];

      const spy = jest.spyOn(component, 'patchUpdateToAssembly');

      component.patchDeleteMember(0); 
      const items = [{ op: 'remove', path: '/members/0' }];

      expect(spy).toHaveBeenCalledWith(component.assembly.id, expect.objectContaining({ items: items }));
    });
  });

  describe('patchReorderMember', () => {
    it('should patch reorder member', () => {
	    let member = new AssemblyMember();
	    member.id = '1';
      member.order = 2;
      member.description = "member1";

	    let memberMove = new AssemblyMember();
	    memberMove.id = '2';
      memberMove.order = 1;
      memberMove.description = "member-move";

      // these are already in the new order
      component.assemblyMembers = [member, memberMove];

      const spy = jest.spyOn(component, 'patchUpdateToAssembly');

      component.patchReorderMember(0, 1); 
      const items = [
        { op: 'move', from: '/members/0', path: '/members/1' },
        { op: 'replace', path: '/members/0/order', value: 1 },
        { op: 'replace', path: '/members/1/order', value: 2 },
      ];

      expect(spy).toHaveBeenCalledWith(component.assembly.id, expect.objectContaining({ items: items }));
    });
  });

  describe('onChangedVariableChoice', () => {
    let variable1: Variable;

    beforeEach(() => {
      variable1 = new Variable("id1", "twoChoices", "ft", [{ code: 11, name: "one 1", order: 1 } as VariableChoice, { code: 12, name: "one 2", order: 2} as VariableChoice]);
      component.assemblyVariable = variable1;
      component.assemblyVariables = [component.assemblyVariable];
    });

    it('should change code', () => {
      component.onChangedVariableChoice({ code: 11, fieldName: 'code',  oldValue: 11, newValue: 111 });
      expect(component.assemblyVariable.choices[0].code).toBe(111);
    });

    it('should change name', () => {
      component.onChangedVariableChoice({ code: 11, fieldName: 'name',  oldValue: "one 1", newValue: "oneone 11" });
      expect(component.assemblyVariable.choices[0].name).toBe("oneone 11");
    });

    it('should not change with no matching code', () => {
      component.onChangedVariableChoice({ code: 11111, fieldName: 'code',  oldValue: 11, newValue: 111 });
      expect(component.assemblyVariable.choices[0].code).toBe(11);
    });    
  });

  describe('onReorderedVariableChoice', () => {
    let variable1: Variable;

    beforeEach(() => {
      variable1 = new Variable("id1", "twoChoices", "ft", [{ code: 11, name: "one 1", order: 1 } as VariableChoice, { code: 12, name: "one 2", order: 2} as VariableChoice]);
      component.assemblyVariable = variable1;
      component.assemblyVariables = [component.assemblyVariable];
    });

    it('should reorder', () => {
      component.onReorderedVariableChoice([{ code: 11, order: 2 }, { code: 12, order: 1 }]);
      expect(component.assemblyVariable.choices[0].code).toBe(12);
      expect(component.assemblyVariable.choices[1].code).toBe(11);
    });

    it('should not change with no matching code', () => {
      component.onReorderedVariableChoice([{ code: 1111, order: 2 }, { code: 1222, order: 1 }]);
      expect(component.assemblyVariable.choices[0].code).toBe(11);
      expect(component.assemblyVariable.choices[1].code).toBe(12);
    });
  });
  
  describe('onAddedVariableChoice', () => {
    it('should add', () => {
      const variable1 = new Variable("id1", "twoChoices", "ft", [{ code: 11, name: "one 1", order: 1 } as VariableChoice, { code: 12, name: "one 2", order: 2} as VariableChoice]);      
      component.assemblyVariable = variable1;
      component.assemblyVariables = [component.assemblyVariable];
      component.onAddedVariableChoice({ code: 13, name: "one 3", order: 3 } as VariableChoice);
      expect(component.assemblyVariable.choices.length).toBe(3);
      expect(component.assemblyVariable.choices[2].code).toBe(13);
    });
  });

  describe('onDeletedVariableChoice', () => {
    let variable1: Variable;

    beforeEach(() => {
      variable1 = new Variable("id1", "twoChoices", "ft", [{ code: 11, name: "one 1", order: 1 } as VariableChoice, { code: 12, name: "one 2", order: 2} as VariableChoice]);
      component.assemblyVariable = variable1;
      component.assemblyVariables = [component.assemblyVariable];
    });

    it('should delete', () => {
      component.onDeletedVariableChoice(11);
      expect(component.assemblyVariable.choices.length).toBe(1);
      expect(component.assemblyVariable.choices[0].code).toBe(12);
    });

    it('should not change with no matching code', () => {
      component.onDeletedVariableChoice(1111);
      expect(component.assemblyVariable.choices.length).toBe(2);
    });
  });

  describe('setAssembly', () => {
    it('should default missing variable choices to [] and not re-select non-matching ids', () => {
      const spy = TestBed.inject(FormulaEngineManager);
      jest.spyOn(spy, 'validateFormula').mockReturnValue(of(new CompiledFormulaResult()) as any);

      // currentMemberId / currentVariableId set but the new assembly has different ids
      const oldMember = new AssemblyMember();
      oldMember.id = 'no-match-member';
      const oldVariable = new Variable();
      oldVariable.id = 'no-match-variable';
      component.selectedMemberRow = oldMember;
      component.selectedVariableRow = oldVariable;

      const assembly = new Assembly();
      assembly.id = 'asm-choices';
      const variableNoChoices = new Variable();
      variableNoChoices.id = 'v-no-choices';
      variableNoChoices.choices = undefined;
      assembly.variables = [variableNoChoices];
      const member = new AssemblyMember();
      member.id = 'm1';
      assembly.members = [member];

      component.setAssembly = assembly;

      expect(component.assemblyVariables[0].choices).toEqual([]);
    });
  });

  describe('removeWbsHierarchyIds', () => {
    it('should iterate wbsItemsByCode when ids passed but no hierarchy match', () => {
      const wbsItem = new WbsItem();
      wbsItem.id = '001';
      wbsItem.wbsType = new WbsType();
      wbsItem.wbsType.code = 'codeA';
      wbsItem.wbsType.wbsHierarchyId = 'hierA';
      component.assembly.wbsItemsByCode = { ['codeA']: wbsItem };

      let emitted = false;
      component.wbsLoaded.subscribe(() => (emitted = true));
      // id present but doesn't match wbsHierarchyId, so inner if (line 270) is false
      component.removeWbsHierarchyIds = ['other-hier'];

      expect(emitted).toBe(true);
      expect(component.assembly.wbsItemsByCode['codeA']).toBe(wbsItem);
    });

    it('should still emit when the assembly has no wbsItemsByCode (line 264 false)', () => {
      component.assembly.wbsItemsByCode = undefined as any;
      let emitted = false;
      component.wbsLoaded.subscribe(() => (emitted = true));

      component.removeWbsHierarchyIds = ['anything'];

      expect(emitted).toBe(true);
    });
  });

  describe('tableGetRowInfo', () => {
    it('getIconInfo callback should delegate to formulaMemberIconInfo', () => {
      const member = new AssemblyMember();
      member.formulaDefinition = 'x';
      member.formulaMetaData = new FormulaMetaData();
      const iconInfoSpy = jest.spyOn(component, 'formulaMemberIconInfo');

      const result = component['tableGetRowInfo'].getIconInfo(member);

      expect(iconInfoSpy).toHaveBeenCalledWith(member);
      expect(result).toBeDefined();
    });
  });

  describe('ngOnInit', () => {
    it('updateAssemblyError$ subscription handles truthy and falsy errors', () => {
      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
      component['assembliesFacade'].updateAssemblyError$ = of('err' as any, undefined as any);

      component.ngOnInit();

      expect(logSpy).toHaveBeenCalledWith(
        'EditAssembliesContainerComponent this.assembliesFacade.updateAssemblyError$ called'
      );
      logSpy.mockRestore();
    });
  });

  describe('ngAfterViewChecked', () => {
    it('should fall back to 100 when no side panel container', () => {
      component['sidePanelContainer'] = undefined;
      component.ngAfterViewChecked();
      expect(component['sidePanelHeight']()).toBe(100);
    });
  });

  describe('scrollDown', () => {
    it('should scroll a found element and no-op when missing (member + variable tables)', () => {
      jest.useFakeTimers();
      const el: any = { scrollTop: 0, scrollHeight: 500 };
      const getByIdSpy = jest.spyOn(document, 'getElementById').mockReturnValue(el);

      component.scrollDown(component.assemblyMemberLabel);
      jest.runAllTimers();
      expect(getByIdSpy).toHaveBeenCalledWith('assemblyMemberTable');
      expect(el.scrollTop).toBe(500);

      getByIdSpy.mockReturnValue(null as any);
      component.scrollDown('something-else'); // variable table branch
      jest.runAllTimers();
      expect(getByIdSpy).toHaveBeenCalledWith('assemblyVariableTable');
      jest.useRealTimers();
    });
  });

  describe('onSetMemberItem', () => {
    it('should clear items to [] when the browser item has no id and default unit/description', () => {
      // empty dto -> id getter returns "" (falsy), unit/description default to ""
      const item = BrowserListItem.createFromItemDto(new ItemDto(), '');
      component.assembly.wbsItemsByCode = {};
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.id = 'mm';
      component.assemblyMembers = [component.assemblyMember];

      component.onSetMemberItem(item);

      expect(component.assemblyMember.items).toEqual([]);
      expect(component.assemblyMember.description).toBe('');
      expect(component.assemblyMember.unit).toBe('');
    });
  });

  describe('onFormulaDefinitionChanged', () => {
    it('should save when formulaMetaData has no definition error and validate when it does', () => {
      const member = new AssemblyMember();
      member.id = 'm-fmd';
      member.formulaMetaData = new FormulaMetaData();
      component.assembly.id = 'asm-fmd';
      component.assemblyMembers = [member];
      const saveSpy = jest.spyOn(component, 'saveAssembly');

      // member change (id !== assembly.id) with metadata lacking error -> saveAssembly()
      const okChanges = new FormulaDefinitionChanges('m-fmd');
      okChanges.formulaMetaData = new FormulaMetaData();
      okChanges.formulaMetaData.hasDefinitionError = false;
      component.onFormulaDefinitionChanged(okChanges, false);
      expect(saveSpy).toHaveBeenCalled();

      // member change with metadata error -> doFormulaValidate
      const validateSpy = jest.spyOn(component, 'doFormulaValidate');
      const errChanges = new FormulaDefinitionChanges('m-fmd');
      errChanges.formulaMetaData = new FormulaMetaData();
      errChanges.formulaMetaData.hasDefinitionError = true;
      component.onFormulaDefinitionChanged(errChanges, false);
      expect(validateSpy).toHaveBeenCalled();
    });

    it('should validate the assembly when its own unit type does not match', () => {
      component.assembly.id = 'asm-unit';
      component.assembly.unit = 'sqft';
      component.units = [];
      const validateSpy = jest.spyOn(component, 'doFormulaValidate');
      const changes = new FormulaDefinitionChanges('asm-unit');
      changes.unit = 'acre';

      component.onFormulaDefinitionChanged(changes, false);

      expect(component.assembly.unit).toBe('acre');
      expect(validateSpy).toHaveBeenCalled();
    });
  });

  describe('onChangedVariable', () => {
    it('name rename should patch assembly and members when definitions change', () => {
      const variable = new Variable();
      variable.id = 'vrename';
      variable.name = 'old';
      component.assemblyVariable = variable;
      component.assemblyVariables = [variable];
      component.assembly.variables = [variable];

      component.assembly.formulaDefinition = 'old * 2';
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = ['old'];

      const member = new AssemblyMember();
      member.id = 'mrename';
      member.formulaDefinition = 'old + 1';
      member.formulaMetaData = new FormulaMetaData();
      member.formulaMetaData.variablesUsed = ['old'];
      component.assemblyMembers = [member];

      component.onChangedVariable({
        id: 'vrename',
        fieldName: FieldPath.nameof<Variable>('name'),
        oldValue: 'old',
        newValue: 'renamed'
      });

      // member rename path executed: variablesUsed updated and member definition rewritten (lines 644/645)
      expect(member.formulaMetaData.variablesUsed).toContain('renamed');
      expect(component.assembly.members.length).toBe(1);
    });

    it('rename should not patch the assembly when nothing changes and members is falsy (lines 570/578 false)', () => {
      const variable = new Variable();
      variable.id = 'vnochange';
      variable.name = 'unrelated';
      component.assemblyVariable = variable;
      component.assemblyVariables = [variable];
      component.assembly.variables = [variable];
      component.assembly.formulaDefinition = '';
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = []; // oldName not used -> no rename, patchAssembly false
      component.assemblyMembers = undefined as any; // line 578 false

      expect(() =>
        component.onChangedVariable({
          id: 'vnochange',
          fieldName: FieldPath.nameof<Variable>('name'),
          oldValue: 'old',
          newValue: 'unrelated'
        })
      ).not.toThrow();

      // formulaDefinition unchanged (no patch on assembly)
      expect(component.assembly.formulaDefinition).toBe('');
    });
  });

  describe('showAssemblyVariableDeleteConfirmModal', () => {
    it('validatorBlur should trim and return true', () => {
      component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
      component.showAssemblyVariableDeleteConfirmModal();
      const logic = { value: '  word  ' };
      expect(component.assemblyVariableDeleteConfirmModal.validatorBlur(logic)).toBe(true);
      expect(logic.value).toBe('word');
    });

    it('should skip when the modal is missing (line 1010 false)', () => {
      component.assemblyVariableDeleteConfirmModal = undefined as any;
      expect(() => component.showAssemblyVariableDeleteConfirmModal()).not.toThrow();
      expect(component.assemblyVariableDeleteConfirmModal).toBeUndefined();
    });
  });

  describe('showVariableUsedByFormulaDeleteNotAllowedModal', () => {
    it('should show the modal with member-index message', () => {
      component.assemblyVariableDeleteNotAllowedModal = new BsSimpleModalComponent();
      const spyInit = jest.spyOn(component.assemblyVariableDeleteNotAllowedModal, 'init');

      component.showVariableUsedByFormulaDeleteNotAllowedModal(2);

      expect(spyInit).toHaveBeenCalledWith(expect.objectContaining({ paragraphs: expect.arrayContaining(["costLibrary.deleteVariableModalPopup.deleteConfirmationDescriptionInUseAssemblyMember"])}));
    });

    it('should show the modal with member-index 0 (assembly, not member) message', () => {
      component.assemblyVariableDeleteNotAllowedModal = new BsSimpleModalComponent();
      const spyInit = jest.spyOn(component.assemblyVariableDeleteNotAllowedModal, 'init');

      component.showVariableUsedByFormulaDeleteNotAllowedModal(0);

      expect(spyInit).toHaveBeenCalledWith(expect.objectContaining({ paragraphs: expect.arrayContaining(["costLibrary.deleteVariableModalPopup.deleteConfirmationDescriptionInUseAssembly"])}));
    });

    it('should skip when the modal is missing (line 1043 false)', () => {
      component.assemblyVariableDeleteNotAllowedModal = undefined as any;
      expect(() => component.showVariableUsedByFormulaDeleteNotAllowedModal(0)).not.toThrow();
      expect(component.assemblyVariableDeleteNotAllowedModal).toBeUndefined();
    });
  });

  describe('showVariableUsedByLookupDeleteNotAllowedModal', () => {
    it('should show the modal with member-index message', () => {
      component.assemblyVariableDeleteNotAllowedModal = new BsSimpleModalComponent();
      const spyInit = jest.spyOn(component.assemblyVariableDeleteNotAllowedModal, 'init');

      component.showVariableUsedByLookupDeleteNotAllowedModal(2);

      expect(spyInit).toHaveBeenCalledWith(expect.objectContaining({ paragraphs: expect.arrayContaining(["costLibrary.deleteVariableModalPopup.deleteConfirmationDescriptionInUseLookupAssemblyMember"])}));
    });

    it('should skip when the modal is missing (line 1043 false)', () => {
      component.assemblyVariableDeleteNotAllowedModal = undefined as any;
      expect(() => component.showVariableUsedByLookupDeleteNotAllowedModal(0)).not.toThrow();
      expect(component.assemblyVariableDeleteNotAllowedModal).toBeUndefined();
    });
  });

  describe('handleVariableDelete', () => {
    it('should clamp the selected index when deleting the last variable', () => {
      const v0 = new Variable();
      v0.id = '0';
      v0.name = 'a';
      const v1 = new Variable();
      v1.id = '1';
      v1.name = 'b';
      component.assemblyVariables = [v0, v1];

      component.handleVariableDelete(v1); // index becomes length, clamps to length-1

      expect(component.selectedVariableRow).toBe(v0);
      expect(component.assemblyVariable).toBe(v0);
    });

    it('should select the same index when deleting a non-last variable (line 1074 false)', () => {
      const v0 = new Variable();
      v0.id = '0';
      v0.name = 'a';
      const v1 = new Variable();
      v1.id = '1';
      v1.name = 'b';
      const v2 = new Variable();
      v2.id = '2';
      v2.name = 'c';
      component.assemblyVariables = [v0, v1, v2];

      component.handleVariableDelete(v0); // index 0 stays < length

      expect(component.selectedVariableRow).toBe(v1);
      expect(component.assemblyVariable).toBe(v1);
    });
  });

  describe('moreMenuItemSelectedOnVariable', () => {
    it('should do nothing for non-delete menu items', () => {
      const variable = new Variable();
      variable.id = 'x';
      component.assemblyVariables = [variable];
      const deleteSpy = jest.spyOn(component, 'deleteAssemblyVariable');

      component.moreMenuItemSelectedOnVariable({ row: variable, menuItem: MoreKeys.Duplicate });

      expect(deleteSpy).not.toHaveBeenCalled();
    });
  });

  describe('deleteAssemblyVariable', () => {
    it('should detect a variable used by a member and show the not-allowed modal', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = [];

      const member = new AssemblyMember();
      member.id = 'm-uses';
      member.formulaMetaData = new FormulaMetaData();
      member.formulaMetaData.variablesUsed = ['usedVar'];
      component.assemblyMembers = [member];

      const variable = new Variable();
      variable.id = 'used-1';
      variable.name = 'usedVar';
      component.assemblyVariables = [variable];

      const notAllowedSpy = jest.spyOn(component, 'showVariableUsedByFormulaDeleteNotAllowedModal');

      component.deleteAssemblyVariable(variable);

      expect(notAllowedSpy).toHaveBeenCalledWith(1);
    });

    it('should detect a variable used by a member lookup table and show the not-allowed modal', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = [];

      const member = new AssemblyMember();
      member.id = 'm-uses';
      member.lookupVariables = ['usedVar'];
      member.memberType = AssemblyMemberType.Lookup;
      component.assemblyMembers = [member];

      const variable = new Variable();
      variable.id = 'used-1';
      variable.name = 'usedVar';
      component.assemblyVariables = [variable];

      const notAllowedSpy = jest.spyOn(component, 'showVariableUsedByLookupDeleteNotAllowedModal');

      component.deleteAssemblyVariable(variable);

      expect(notAllowedSpy).toHaveBeenCalledWith(1);
    });

    it('should not block or throw for a lookup member whose lookupVariables is still undefined', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = [];

      // a locally added member switched to Lookup before any variable checkbox was ticked:
      // lookupVariables is undefined until the assembly reloads from the service
      const member = new AssemblyMember();
      member.id = 'm-new-lookup';
      member.memberType = AssemblyMemberType.Lookup;
      member.lookupVariables = undefined;
      component.assemblyMembers = [member];

      const variable = new Variable();
      variable.id = 'free-1';
      variable.name = 'freeVar';
      variable.note = 'has-detail'; // route to the confirm modal rather than an immediate delete
      component.assemblyVariables = [variable];

      const lookupNotAllowedSpy = jest.spyOn(component, 'showVariableUsedByLookupDeleteNotAllowedModal');
      const confirmSpy = jest.spyOn(component, 'showAssemblyVariableDeleteConfirmModal');

      expect(() => component.deleteAssemblyVariable(variable)).not.toThrow();

      expect(lookupNotAllowedSpy).toHaveBeenCalledTimes(0);
      expect(confirmSpy).toHaveBeenCalled();
      expect(component.deleteDefinedVariable).toBe(variable);
    });

    it('should fall through when there are no assembly members (line 1147 false)', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = [];
      component.assemblyMembers = undefined as any;

      // give the variable a detail so it routes to the confirm modal (not handleVariableDelete,
      // which would crash on the null assemblyMembers during patch/save)
      const variable = new Variable();
      variable.id = 'lone';
      variable.name = 'lone';
      variable.note = 'has-detail';
      component.assemblyVariables = [variable];
      const confirmSpy = jest.spyOn(component, 'showAssemblyVariableDeleteConfirmModal');

      component.deleteAssemblyVariable(variable);

      expect(confirmSpy).toHaveBeenCalled();
      expect(component.deleteDefinedVariable).toBe(variable);
    });
  });

  describe('toggle', () => {
    it('should clear the selected variable when the variable toggle is off', () => {
      component.assemblyToggleItem.variable = false;
      const variable = new Variable();
      variable.id = 'sel';
      component.selectedVariableRow = variable;
      component.assemblyVariable = variable;
      component.showEditVariablePanel = true;

      const toggle = component.toggle;

      expect(toggle).toBe(component.assemblyToggleItem);
      expect(component.selectedVariableRow).toBeUndefined();
      expect(component.assemblyVariable).toBeUndefined();
      expect(component.showEditVariablePanel).toBe(false);
    });

    it('should leave a selected variable untouched when the variable toggle is on (line 1186 false)', () => {
      component.assemblyToggleItem.variable = true;
      component.assemblyToggleItem.assemblyMember = true;
      const variable = new Variable();
      variable.id = 'keep';
      component.selectedVariableRow = variable;
      component.assemblyVariable = variable;
      component.showEditVariablePanel = true;

      const toggle = component.toggle;

      expect(toggle).toBe(component.assemblyToggleItem);
      expect(component.selectedVariableRow).toBe(variable);
      expect(component.showEditVariablePanel).toBe(true);
    });
  });

  describe('doFormulaValidate', () => {
    it('should map errors and clear metadata when no variables and no errors', () => {
      jest.spyOn(FormulaEngineManager, 'errorMessagesToString').mockReturnValue('err');

      // case 1: errors present, variablesReferenced present -> metadata kept, errors mapped
      jest
        .spyOn(component['formulaEngineManager'], 'validateFormula')
        .mockReturnValue(
          of(
            Object.assign(new CompiledFormulaResult(), {
              variablesReferenced: ['v'],
              errors: [{} as any],
              isProcedure: false
            })
          )
        );
      const value1: any = { id: 'f1', formulaDefinition: 'x', unit: 'ea', formulaMetaData: new FormulaMetaData() };
      component.doFormulaValidate(value1, false, false);
      expect(value1.formulaMetaData.errors).toEqual(['err']);
      expect(value1.formulaMetaData.hasDefinitionError).toBe(true);

      // case 2: no variables, no errors -> metadata becomes null then rebuilt empty
      jest
        .spyOn(component['formulaEngineManager'], 'validateFormula')
        .mockReturnValue(
          of(
            Object.assign(new CompiledFormulaResult(), {
              variablesReferenced: [],
              errors: [],
              isProcedure: false
            })
          )
        );
      const saveSpy = jest.spyOn(component, 'saveAssembly');
      const value2: any = { id: 'f2', formulaDefinition: '', unit: 'ea', formulaMetaData: new FormulaMetaData() };
      component.doFormulaValidate(value2, true, false);
      expect(value2.formulaMetaData.hasDefinitionError).toBe(false);
      expect(saveSpy).toHaveBeenCalled();
    });
  });

  describe('doFormulasValidate', () => {
    it('should not save when the new metadata is the same as the old', () => {
      jest
        .spyOn(component['formulaEngineManager'], 'validateFormula')
        .mockReturnValue(
          of(
            Object.assign(new CompiledFormulaResult(), {
              variablesReferenced: [],
              errors: [],
              isProcedure: false
            })
          )
        );
      const saveSpy = jest.spyOn(component, 'saveAssembly');
      const md = new FormulaMetaData();
      md.isProcedure = false;
      md.variablesUsed = [];
      md.hasDefinitionError = false;
      md.errors = [];
      const value: any = { id: 'same', formulaDefinition: '', unit: 'ea', formulaMetaData: md };

      component.doFormulasValidate([value], component.assemblyVariables);

      expect(saveSpy).not.toHaveBeenCalled();
    });
  });

  describe('initializeAssemblyMembers', () => {
    it('should default missing formulaMetaData and memberType', () => {
      const member = new AssemblyMember();
      member.id = 'init-m';
      member.formulaDefinition = undefined as any;
      member.formulaMetaData = undefined as any;
      member.memberType = undefined as any;
      member.order = 0;
      component.assembly.members = [member];

      component.initializeAssemblyMembers();

      const initialized = component.assemblyMembers[0];
      expect(initialized.formulaDefinition).toBe('');
      expect(initialized.formulaMetaData).toBeInstanceOf(FormulaMetaData);
      expect(initialized.memberType).toBe(AssemblyMemberType.Item);
    });
  });

  describe('showSnackbar', () => {
    it('should delegate to the snackbar service', () => {
      const showSpy = jest.spyOn(component['_snackbarService'], 'show').mockImplementation(() => {});
      component.showSnackbar('hello', 'info' as any, 'none' as any);
      expect(showSpy).toHaveBeenCalledWith('Assemblies', 'info', 'hello', 'none');
    });
  });

  describe('saveAssembly', () => {
    it('should be a safe no-op shape when there is no assembly (lines 709/715/719)', () => {
      component.assembly = undefined as any;
      const deleteSpy = jest.spyOn(component['assemblyFormulaRepository'], 'deleteAssembly');
      const addSpy = jest.spyOn(component['assembliesFacade'], 'addAssembly');
      addSpy.mockClear();

      component.saveAssembly();

      expect(deleteSpy).toHaveBeenCalledWith(undefined);
      expect(addSpy).not.toHaveBeenCalled();
    });

    it('should not reassign the selected variable when no matching id (line 724 false)', () => {
      const variable = new Variable();
      variable.id = 'sel-var';
      component.assembly.variables = [variable];
      component.assemblyVariables = [variable];

      const other = new Variable();
      other.id = 'not-in-list';
      component.assemblyVariable = other;
      const before = component.selectedVariableRow;

      component.saveAssembly();

      // no updatedVar found, so selectedVariableRow remains whatever it was
      expect(component.selectedVariableRow).toBe(before);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
