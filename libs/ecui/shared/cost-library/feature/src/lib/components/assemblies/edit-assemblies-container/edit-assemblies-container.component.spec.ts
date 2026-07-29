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
  VariableChoice,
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
  BsSimpleModalComponent,
} from '@hcworkspace/ecui/ui-common';
import { FieldPath, JsonPatch, RepositoryByKey, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { CompiledFormulaResult, FormulaEngineErrorReturn } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import {
  AssemblyDto,
  AssemblyMember,
  AssemblyMemberType,
  ItemDto,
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
      return of('error');
    },
    clearAssemblyError() {},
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
    },
  };

  // the component copies the emitted array reference, so tests can push units into stubUnits
  // after component creation and the component sees them
  const stubUnits: UnitWithCode[] = [];
  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of(stubUnits);
    },
    getRepositoryByKey: () => new RepositoryByKey<UnitWithCode>('code'),
  };

  const routerStub = <any>{
    navigate() {},
    get queryParams() {
      return of({ isNotFound: false });
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        HttpClientModule,
        TranslocoLocaleModule,
        RouterTestingModule,
        FormsModule,
        UiCommonModule,
        UtilsCommonModule,
        EditAssembliesContainerComponent,
      ],
      providers: [
        { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
        { provide: FormulaEngineManager, useFactory: () => formulaEngineManagerStub },
        { provide: AssemblyFormulaRepository, useFactory: () => assemblyFormulaRepositoryStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: Router, useFactory: () => routerStub },
        provideZoneChangeDetection(),
      ],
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
    stubUnits.length = 0;

    component.assemblyToggleItem = new AssemblyToggleItem();
    // For testing, By default assembly member will be visible
    component.assemblyToggleItem.assemblyMember = true;
    fixture.detectChanges();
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

    it('updatedAssembly$ subscription logs for a truthy emission and stays silent for a falsy one', () => {
      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
      const updatedAssembly$Spy = jest
        .spyOn(assembliesFacadeStub, 'updatedAssembly$', 'get')
        .mockReturnValue(of({ id: '1' } as any, undefined as any));

      component.ngOnInit();

      expect(logSpy).toHaveBeenCalledWith(
        'EditAssembliesContainerComponent this.assembliesFacade.updatedAssembly$ called'
      );
      logSpy.mockRestore();
      updatedAssembly$Spy.mockRestore();
    });
  });

  describe('ngAfterViewChecked', () => {
    it('should fall back to 100 when no side panel container', () => {
      component['sidePanelContainer'] = undefined;
      component.ngAfterViewChecked();
      expect(component['sidePanelHeight']()).toBe(100);
    });

    it('should use the side panel container offsetHeight when available', () => {
      component['sidePanelContainer'] = { nativeElement: { offsetHeight: 250 } } as any;
      component.ngAfterViewChecked();
      expect(component['sidePanelHeight']()).toBe(250);
    });
  });

  describe('disableRightPanel', () => {
    it('should disable rightpanel when formula definition textarea clicked', () => {
      component.disableRightPanel();
      expect(component.showEditVariablePanel).toBeFalsy();
      expect(component.showEditMemberPanel).toBeFalsy();
      expect(component.showCalculatorPanel).toBeFalsy();
      expect(component.selectedVariableRow).toBeUndefined();
      expect(component.selectedMemberRow).toBeUndefined();
    });
  });

  describe('wbsTypes', () => {
    it('should return the library wbsTypes', () => {
      component.library.wbsTypes = [{ id: 'wt1' }] as any;
      expect(component.wbsTypes).toEqual([{ id: 'wt1' }]);
    });
  });

  describe('selectedWbsHierarchies', () => {
    it('should return selected hier wbs types', () => {
      component.library.wbsHierarchies = [];

      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test 1', 2);
      component.library.wbsHierarchies.push(wbsHierarchy);

      expect(component.selectedWbsHierarchies.length).toBe(1);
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

      let wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test 1', 1);
      component.library.wbsHierarchies.push(wbsHierarchy);

      expect(component.selectedFlatWbsTypes.length).toBe(1);

      component.library.wbsHierarchies = [];

      // else part
      wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test 1', 2);
      component.library.wbsHierarchies.push(wbsHierarchy);

      expect(component.selectedFlatWbsTypes.length).toBe(0);

      component.library.wbsHierarchies = undefined;
      expect(component.selectedWbsHierarchies.length).toBe(0);
    });
  });

  describe('assemblyToEdit', () => {
    it('should return the assembly when set, and undefined when cleared', () => {
      const assembly = new Assembly();
      assembly.id = '1';
      component.assembly = assembly;
      expect(component.assemblyToEdit).toBe(assembly);

      component.assembly = undefined;
      expect(component.assemblyToEdit).toBeUndefined();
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

  describe('formulaDefinitionSelected', () => {
    it('should expose no formula when there is no assembly', () => {
      component.assembly = undefined;
      component.formulaDefinitionSelected();
      expect(component.formulaForCalculator).toBeNull();
    });

    it('should build the full calculator formula from the assembly when the panel is opened', () => {
      const assembly = new Assembly();
      assembly.id = 'a1';
      assembly.unit = 'EA';
      assembly.formulaDefinition = 'x + y';
      assembly.variables = undefined;
      component.assembly = assembly;

      component.formulaDefinitionSelected();

      expect(component.showCalculatorPanel).toBe(true);
      expect(component.formulaForCalculator).toEqual({
        id: 'a1',
        name: '',
        isDeleted: false,
        unit: 'EA',
        formulaDefinition: 'x + y',
        formulaMetaData: new FormulaMetaData(),
        variables: [],
      });
    });

    it('should set up for displaying the formula definition, clearing member/variable selection', () => {
      let member = new AssemblyMember();
      member.id = '1';
      member.description = 'desc';
      component.assemblyMembers = [member];

      let variable = new Variable();
      variable.id = '1';
      component.assemblyVariables = [variable];

      component.showCalculatorPanel = false;
      component.showEditMemberPanel = true;
      component.showEditVariablePanel = true;

      component.assemblyMember = member;
      component.selectedMemberRow = member;
      component.selectedVariableRow = variable;

      component.formulaForCalculator = undefined;

      component.formulaDefinitionSelected();

      expect(component.showCalculatorPanel).toBe(true);
      expect(component.showEditMemberPanel).toBe(false);
      expect(component.showEditVariablePanel).toBe(false);

      expect(component.assemblyMember).toBeUndefined();
      expect(component.selectedMemberRow).toBeUndefined();
      expect(component.selectedVariableRow).toBeUndefined();

      expect(component.formulaForCalculator).toBeTruthy();

      component.formulaForCalculator = undefined;

      component.formulaDefinitionSelected();
      expect(component.formulaForCalculator).toBeUndefined();
    });
  });

  describe('onMemberRowClick', () => {
    it('should show the member panel and hide the variable panel', () => {
      component.selectedMemberIsNew = true;
      const member = new AssemblyMember();
      member.id = 'm1';

      component.onMemberRowClick({ row: member });

      expect(component.showEditMemberPanel).toBeTruthy();
      expect(component.showEditVariablePanel).toBeFalsy();
      expect(component.showCalculatorPanel).toBeFalsy();
      expect(component.isVariableAddDisabled).toBeFalsy();
      expect(component.selectedMemberIsNew).toBe(false);
      expect(component.assemblyMember).toBe(member);
      expect(component.selectedMemberRow).toBe(member);
      expect(component.selectedVariableRow).toBeUndefined();

      const variable = new Variable();
      component.assemblyVariables = [variable];
      component.onMemberRowClick({ row: new AssemblyMember() });
      expect(component.assemblyVariables.length).toBe(1);
    });
  });

  describe('onVariableRowClick', () => {
    it('should show the variable panel and hide the member panel', () => {
      component.selectedVariableIsNew = true;
      component.onMemberRowClick({ row: new AssemblyMember() });

      const variable = new Variable();
      variable.id = 'v1';
      component.onVariableRowClick({ row: variable });

      expect(component.showEditMemberPanel).toBeFalsy();
      expect(component.showEditVariablePanel).toBeTruthy();
      expect(component.showCalculatorPanel).toBeFalsy();
      expect(component.selectedVariableIsNew).toBe(false);
      expect(component.assemblyVariable).toBe(variable);
      expect(component.selectedVariableRow).toBe(variable);
      expect(component.selectedMemberRow).toBeUndefined();
    });
  });

  describe('onChangeMember', () => {
    it('should coerce a non-string formula definition to an empty string and keep string values', () => {
      const member = new AssemblyMember();
      member.id = 'm-coerce';
      member.formulaMetaData = new FormulaMetaData();
      component.assemblyMember = member;
      component.assemblyMembers = [member];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.onChangeMember({ fieldName: 'formulaDefinition', value: 1 });
      expect(member.formulaDefinition).toBe('');
      // every member in the list is flagged for update, not just the one being edited
      expect(member.updateMember).toBe(true);

      component.onChangeMember({ fieldName: 'formulaDefinition', value: 'x + 1' });
      expect(member.formulaDefinition).toBe('x + 1');
      expect(addSpy).toHaveBeenCalled();
    });

    it('should update the member unit through the formula-definition-changed path', () => {
      component.assembly.wbsItemsByCode = {};
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.id = '1';
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = ['old'];
      component.assemblyMembers.push(component.assemblyMember);
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.onChangeMember({ fieldName: FieldPath.nameof<AssemblyMember>('unit'), value: 'sqft' });
      expect(component.assemblyMember.unit).toBe('sqft');
      expect(component.assemblyMember.updateMember).toBe(true);
      expect(addSpy).toHaveBeenCalled();
    });

    it('should update simple member fields', () => {
      component.assembly.wbsItemsByCode = {};
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.id = '1';
      component.assemblyMembers = [component.assemblyMember];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.onChangeMember({ fieldName: FieldPath.nameof<AssemblyMember>('description'), value: 'name' });
      expect(component.assemblyMember.description).toBe('name');
      expect(component.assemblyMember.updateMember).toBe(true);

      component.onChangeMember({ fieldName: FieldPath.nameof<AssemblyMember>('formulaDefinition'), value: 'formula' });
      expect(component.assemblyMember.formulaDefinition).toBe('formula');

      component.onChangeMember({ fieldName: FieldPath.nameof<AssemblyMember>('description'), value: 'description' });
      expect(component.assemblyMember.description).toBe('description');
      expect(addSpy).toHaveBeenCalled();
    });
  });

  // Shared fixture for the variable/choice change handlers: a lookup member on two variables
  // (size x color) with one item per cell, a lookup member with a variable assigned but no items
  // placed yet, and a regular item member that must never be touched by lookup fix-ups.
  function createLookupMembersFixture() {
    const sizeVariable = new Variable('size-id', 'size', 'ft', [
      { code: 11, name: 'small', order: 1 } as VariableChoice,
      { code: 12, name: 'large', order: 2 } as VariableChoice,
    ]);
    const colorVariable = new Variable('color-id', 'color', 'ea', [
      { code: 21, name: 'red', order: 1 } as VariableChoice,
      { code: 22, name: 'blue', order: 2 } as VariableChoice,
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
      createItem('a', 'costItemA', [
        new AssemblyMemberItemSpecification('size', 11, 'small'),
        new AssemblyMemberItemSpecification('color', 21, 'red'),
      ]),
      createItem('b', 'costItemB', [
        new AssemblyMemberItemSpecification('size', 11, 'small'),
        new AssemblyMemberItemSpecification('color', 22, 'blue'),
      ]),
      createItem('c', 'costItemC', [
        new AssemblyMemberItemSpecification('size', 12, 'large'),
        new AssemblyMemberItemSpecification('color', 21, 'red'),
      ]),
      createItem('d', 'costItemD', [
        new AssemblyMemberItemSpecification('size', 12, 'large'),
        new AssemblyMemberItemSpecification('color', 22, 'blue'),
      ]),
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

  const expectedSpec = (variableName: string, choiceCode: number, choiceName: string) => ({
    variableName,
    choiceCode,
    choiceName,
  });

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

  // Expected shapes of the AssemblyDto payload handed to assembliesFacade.addAssembly -
  // the observable output of every save flow in this component.
  const emptyMetaDataDto = FormulaMetaData.toDto(undefined);

  const itemDto = (itemId: string, specifications: object[]) => ({ itemId, specifications });

  const expectedLookupMemberDto = (items: object[], lookupVariables: string[] = ['size', 'color']) => ({
    id: 'member-lookup',
    description: 'lookup on size and color',
    unit: '',
    memberType: AssemblyMemberType.Lookup,
    lookupVariables,
    formulaMetaData: emptyMetaDataDto,
    items,
  });

  const expectedEmptyLookupMemberDto = (lookupVariables: string[] = ['size']) => ({
    id: 'member-empty-lookup',
    description: 'lookup on size with no items yet',
    unit: '',
    memberType: AssemblyMemberType.Lookup,
    lookupVariables,
    formulaMetaData: emptyMetaDataDto,
    items: [],
  });

  const expectedItemMemberDto = () => ({
    id: 'member-item',
    description: 'regular item member',
    unit: '',
    memberType: AssemblyMemberType.Item,
    formulaMetaData: emptyMetaDataDto,
    items: [itemDto('costItemX', [])],
  });

  const baseFixtureMemberDtos = () => [
    expectedLookupMemberDto([
      itemDto('costItemA', [expectedSpec('size', 11, 'small'), expectedSpec('color', 21, 'red')]),
      itemDto('costItemB', [expectedSpec('size', 11, 'small'), expectedSpec('color', 22, 'blue')]),
      itemDto('costItemC', [expectedSpec('size', 12, 'large'), expectedSpec('color', 21, 'red')]),
      itemDto('costItemD', [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')]),
    ]),
    expectedEmptyLookupMemberDto(),
    expectedItemMemberDto(),
  ];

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
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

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

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.id).toBe('1234');
      // the rename also revalidates the assembly's own formula, normalizing the undefined definition to ""
      expect(savedDto.formulaDefinition).toBe('');
      expect(savedDto.formulaMetaData).toEqual(emptyMetaDataDto);
      // a rename revalidates every member formula, normalizing an undefined definition to ""
      expect(savedDto.members).toEqual([
        {
          ...expectedLookupMemberDto(
            [
              itemDto('costItemA', [expectedSpec('size_2', 11, 'small'), expectedSpec('color', 21, 'red')]),
              itemDto('costItemB', [expectedSpec('size_2', 11, 'small'), expectedSpec('color', 22, 'blue')]),
              itemDto('costItemC', [expectedSpec('size_2', 12, 'large'), expectedSpec('color', 21, 'red')]),
              itemDto('costItemD', [expectedSpec('size_2', 12, 'large'), expectedSpec('color', 22, 'blue')]),
            ],
            ['size_2', 'color']
          ),
          formulaDefinition: '',
        },
        { ...expectedEmptyLookupMemberDto(['size_2']), formulaDefinition: '' },
        { ...expectedItemMemberDto(), formulaDefinition: '' },
      ]);
      expect(savedDto.variables).toEqual([
        {
          id: 'size-id',
          name: 'size_2',
          unit: 'ft',
          choices: [
            { code: 11, name: 'small', order: 1 },
            { code: 12, name: 'large', order: 2 },
          ],
        },
        {
          id: 'color-id',
          name: 'color',
          unit: 'ea',
          choices: [
            { code: 21, name: 'red', order: 1 },
            { code: 22, name: 'blue', order: 2 },
          ],
        },
      ]);
    });

    it('should not touch any member when the renamed variable is not referenced by any lookup table', () => {
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();
      const unusedVariable = new Variable('unused-id', 'unused', 'ft', [
        { code: 31, name: 'u 1', order: 1 } as VariableChoice,
      ]);
      component.assemblyVariables.push(unusedVariable);
      component.assemblyVariable = unusedVariable;

      component.onChangedVariable({
        id: unusedVariable.id,
        fieldName: 'name',
        oldValue: 'unused',
        newValue: 'unused_2',
      });

      expect(component.assemblyVariables[2]).toEqual({
        id: 'unused-id',
        name: 'unused_2',
        unit: 'ft',
        choices: [{ code: 31, name: 'u 1', order: 1 }],
      });
      expect(component.assemblyMembers).toEqual(expectedRebuiltMembers('size'));

      // the rename is still saved (the variable itself changed); the members' lookup data is untouched,
      // though revalidation normalizes their undefined formula definitions to ""
      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      // renaming an unused variable still revalidates the assembly's own formula the same way
      expect(savedDto.formulaDefinition).toBe('');
      expect(savedDto.formulaMetaData).toEqual(emptyMetaDataDto);
      expect(savedDto.members).toEqual(
        baseFixtureMemberDtos().map((memberDto) => ({ ...memberDto, formulaDefinition: '' }))
      );
      expect(savedDto.variables).toEqual([
        {
          id: 'size-id',
          name: 'size',
          unit: 'ft',
          choices: [
            { code: 11, name: 'small', order: 1 },
            { code: 12, name: 'large', order: 2 },
          ],
        },
        {
          id: 'color-id',
          name: 'color',
          unit: 'ea',
          choices: [
            { code: 21, name: 'red', order: 1 },
            { code: 22, name: 'blue', order: 2 },
          ],
        },
        { id: 'unused-id', name: 'unused_2', unit: 'ft', choices: [{ code: 31, name: 'u 1', order: 1 }] },
      ]);
    });

    it('should update simple variable fields (note, minimum, maximum, initialValue) and revalidate on name change', () => {
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.id = '1';
      component.assemblyMembers = [component.assemblyMember];

      component.assemblyVariable = new Variable();
      component.assemblyVariable.id = 'varid1';
      component.assemblyVariable.minimum = 2;
      component.assemblyVariable.maximum = 6;
      component.assemblyVariable.initialValue = 2;
      component.assemblyVariables = [component.assemblyVariable];

      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('name'),
        oldValue: '',
        newValue: 'variable',
      });
      expect(component.assemblyVariable.name).toBe('variable');

      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('note'),
        oldValue: '',
        newValue: 'note',
      });
      expect(component.assemblyVariable.note).toBe('note');

      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('minimum'),
        oldValue: 2,
        newValue: 1,
      });
      expect(component.assemblyVariable.minimum).toBe(1);

      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('maximum'),
        oldValue: 6,
        newValue: 5,
      });
      expect(component.assemblyVariable.maximum).toBe(5);

      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('initialValue'),
        oldValue: 2,
        newValue: 1,
      });
      expect(component.assemblyVariable.initialValue).toBe(1);

      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('minimum'),
        oldValue: 1,
        newValue: undefined,
      });
      expect(component.assemblyVariable.minimum).toBe(undefined);

      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('maximum'),
        oldValue: 5,
        newValue: undefined,
      });
      expect(component.assemblyVariable.maximum).toBe(undefined);

      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('initialValue'),
        oldValue: 1,
        newValue: undefined,
      });
      expect(component.assemblyVariable.initialValue).toBe(undefined);

      component.assemblyVariable.name = 'variable';
      component.assemblyVariables = [component.assemblyVariable];
      component.assemblyMember.formulaMetaData = new FormulaMetaData();
      component.assemblyMember.formulaMetaData.hasDefinitionError = true;
      component.assemblyMember.formulaMetaData.variablesUsed = ['old'];
      component.assemblyMember.formulaDefinition = 'old * 2';

      component.assemblyMembers = [component.assemblyMember];
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.hasDefinitionError = true;
      component.assembly.formulaMetaData.variablesUsed = ['old'];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();
      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('name'),
        oldValue: 'old',
        newValue: 'variable',
      });
      expect(component.assemblyVariable.name).toBe('variable');
      // a definition error forces revalidation (not a direct save) before the assembly is saved
      expect(addSpy).toHaveBeenCalled();

      addSpy.mockClear();
      component.assemblyMembers = [component.assemblyMember];
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = ['old'];
      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('name'),
        oldValue: 'old',
        newValue: 'variable',
      });
      expect(component.assemblyVariable.name).toBe('variable');
      // no definition error this time - the rename saves directly through the patch path
      expect(addSpy).toHaveBeenCalled();
    });

    it('should update the unit when the unit type matches, once a matching unit is available', () => {
      component.assembly.wbsItemsByCode = {};
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.id = '1';
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = ['old'];
      component.assemblyMembers = [component.assemblyMember];

      component.assemblyVariable = new Variable();
      component.assemblyVariable.id = 'varid1';
      component.assemblyVariables = [component.assemblyVariable];
      component.assembly.variables = [component.assemblyVariable];
      const validateSpy = jest.spyOn(formulaEngineManagerStub, 'validateFormula').mockClear();

      // the field is assigned unconditionally, even before a matching unit exists - the mismatch
      // instead routes the assembly through the (re)validation path
      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('unit'),
        oldValue: 'old',
        newValue: 'bag',
      });
      expect(component.assemblyVariable.unit).toEqual('bag');
      expect(validateSpy).toHaveBeenCalled();

      validateSpy.mockClear();
      stubUnits.push(
        new UnitWithCode('old', new UnitBase('unit', 'type', 'unit type', 1, 1)),
        new UnitWithCode('bag', new UnitBase('unit', 'type', 'unit type', 1, 1))
      );
      component.onChangedVariable({
        id: 'varid1',
        fieldName: FieldPath.nameof<Variable>('unit'),
        oldValue: 'old',
        newValue: 'bag',
      });
      expect(component.assemblyVariable.unit).toEqual('bag');
      // once the unit types match, the assembly saves directly without another validation round-trip
      expect(validateSpy).not.toHaveBeenCalled();
    });

    it('should rewrite member formula definitions and variablesUsed on rename', () => {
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
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.onChangedVariable({
        id: 'vrename',
        fieldName: FieldPath.nameof<Variable>('name'),
        oldValue: 'old',
        newValue: 'renamed',
      });

      // member rename path executed: variablesUsed updated and member definition rewritten
      expect(member.formulaMetaData.variablesUsed).toEqual(['renamed']);
      expect(member.formulaDefinition).toBe('renamed + 1');
      // the assembly's own formula is rewritten the same way
      expect(component.assembly.formulaDefinition).toBe('renamed * 2');
      expect(component.assembly.formulaMetaData.variablesUsed).toEqual(['renamed']);
      expect(component.assembly.members.length).toBe(1);
      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.formulaDefinition).toBe('renamed * 2');
      expect(savedDto.members[0].formulaDefinition).toBe('renamed + 1');
    });

    it('should not patch the assembly when nothing changes and members is falsy', () => {
      const variable = new Variable();
      variable.id = 'vnochange';
      variable.name = 'unrelated';
      component.assemblyVariable = variable;
      component.assemblyVariables = [variable];
      component.assembly.variables = [variable];
      component.assembly.formulaDefinition = '';
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = []; // oldName not used -> no rename, patchAssembly false
      component.assemblyMembers = undefined as any;
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      expect(() =>
        component.onChangedVariable({
          id: 'vnochange',
          fieldName: FieldPath.nameof<Variable>('name'),
          oldValue: 'old',
          newValue: 'unrelated',
        })
      ).not.toThrow();

      // formulaDefinition unchanged (no patch on assembly)
      expect(component.assembly.formulaDefinition).toBe('');
      expect(addSpy).not.toHaveBeenCalled();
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
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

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
            {
              id: 'a',
              itemId: 'costItemA',
              specifications: [expectedSpec('size', 111, 'small'), expectedSpec('color', 21, 'red')],
            },
            {
              id: 'b',
              itemId: 'costItemB',
              specifications: [expectedSpec('size', 111, 'small'), expectedSpec('color', 22, 'blue')],
            },
            {
              id: 'c',
              itemId: 'costItemC',
              specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 21, 'red')],
            },
            {
              id: 'd',
              itemId: 'costItemD',
              specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')],
            },
          ],
        },
        expectedEmptyLookupMember(),
        expectedItemMember(),
      ]);

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.members).toEqual([
        expectedLookupMemberDto([
          itemDto('costItemA', [expectedSpec('size', 111, 'small'), expectedSpec('color', 21, 'red')]),
          itemDto('costItemB', [expectedSpec('size', 111, 'small'), expectedSpec('color', 22, 'blue')]),
          itemDto('costItemC', [expectedSpec('size', 12, 'large'), expectedSpec('color', 21, 'red')]),
          itemDto('costItemD', [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')]),
        ]),
        expectedEmptyLookupMemberDto(),
        expectedItemMemberDto(),
      ]);
      expect(savedDto.variables).toEqual([
        {
          id: 'size-id',
          name: 'size',
          unit: 'ft',
          choices: [
            { code: 111, name: 'small', order: 1 },
            { code: 12, name: 'large', order: 2 },
          ],
        },
        {
          id: 'color-id',
          name: 'color',
          unit: 'ea',
          choices: [
            { code: 21, name: 'red', order: 1 },
            { code: 22, name: 'blue', order: 2 },
          ],
        },
      ]);
    });

    it('should change the choice name and update every specification that references it, leaving everything else untouched', () => {
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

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
            {
              id: 'a',
              itemId: 'costItemA',
              specifications: [expectedSpec('size', 11, 'tiny'), expectedSpec('color', 21, 'red')],
            },
            {
              id: 'b',
              itemId: 'costItemB',
              specifications: [expectedSpec('size', 11, 'tiny'), expectedSpec('color', 22, 'blue')],
            },
            {
              id: 'c',
              itemId: 'costItemC',
              specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 21, 'red')],
            },
            {
              id: 'd',
              itemId: 'costItemD',
              specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')],
            },
          ],
        },
        expectedEmptyLookupMember(),
        expectedItemMember(),
      ]);

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.members).toEqual([
        expectedLookupMemberDto([
          itemDto('costItemA', [expectedSpec('size', 11, 'tiny'), expectedSpec('color', 21, 'red')]),
          itemDto('costItemB', [expectedSpec('size', 11, 'tiny'), expectedSpec('color', 22, 'blue')]),
          itemDto('costItemC', [expectedSpec('size', 12, 'large'), expectedSpec('color', 21, 'red')]),
          itemDto('costItemD', [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')]),
        ]),
        expectedEmptyLookupMemberDto(),
        expectedItemMemberDto(),
      ]);
      expect(savedDto.variables).toEqual([
        {
          id: 'size-id',
          name: 'size',
          unit: 'ft',
          choices: [
            { code: 11, name: 'tiny', order: 1 },
            { code: 12, name: 'large', order: 2 },
          ],
        },
        {
          id: 'color-id',
          name: 'color',
          unit: 'ea',
          choices: [
            { code: 21, name: 'red', order: 1 },
            { code: 22, name: 'blue', order: 2 },
          ],
        },
      ]);
    });

    it('should update only the variable when the changed choice is not referenced by any specification', () => {
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();
      const finishVariable = new Variable('finish-id', 'finish', 'ea', [
        { code: 41, name: 'matte', order: 1 } as VariableChoice,
      ]);
      component.assemblyVariables.push(finishVariable);
      component.assemblyVariable = finishVariable;
      itemMember.items[0].specifications = undefined; // items without specifications must be skipped, not crash
      const membersBefore = JSON.parse(JSON.stringify(component.assemblyMembers));

      component.onChangedVariableChoice({ code: 41, fieldName: 'code', oldValue: 41, newValue: 42 });

      expect(component.assemblyVariable.choices).toEqual([{ code: 42, name: 'matte', order: 1 }]);
      expect(component.assemblyMembers).toEqual(membersBefore);

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.variables).toEqual([
        {
          id: 'size-id',
          name: 'size',
          unit: 'ft',
          choices: [
            { code: 11, name: 'small', order: 1 },
            { code: 12, name: 'large', order: 2 },
          ],
        },
        {
          id: 'color-id',
          name: 'color',
          unit: 'ea',
          choices: [
            { code: 21, name: 'red', order: 1 },
            { code: 22, name: 'blue', order: 2 },
          ],
        },
        { id: 'finish-id', name: 'finish', unit: 'ea', choices: [{ code: 42, name: 'matte', order: 1 }] },
      ]);
    });

    it('should update only the variable when the renamed choice is not referenced by any specification', () => {
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();
      const finishVariable = new Variable('finish-id', 'finish', 'ea', [
        { code: 41, name: 'matte', order: 1 } as VariableChoice,
      ]);
      component.assemblyVariables.push(finishVariable);
      component.assemblyVariable = finishVariable;
      const membersBefore = JSON.parse(JSON.stringify(component.assemblyMembers));

      component.onChangedVariableChoice({ code: 41, fieldName: 'name', oldValue: 'matte', newValue: 'gloss' });

      expect(component.assemblyVariable.choices).toEqual([{ code: 41, name: 'gloss', order: 1 }]);
      expect(component.assemblyMembers).toEqual(membersBefore);

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.members).toEqual(baseFixtureMemberDtos());
      expect(savedDto.variables[2]).toEqual({
        id: 'finish-id',
        name: 'finish',
        unit: 'ea',
        choices: [{ code: 41, name: 'gloss', order: 1 }],
      });
    });

    it('should change nothing when no choice matches the code', () => {
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();
      const membersBefore = JSON.parse(JSON.stringify(component.assemblyMembers));
      const choicesBefore = JSON.parse(JSON.stringify(component.assemblyVariable.choices));

      component.onChangedVariableChoice({ code: 11111, fieldName: 'code', oldValue: 11, newValue: 111 });

      expect(component.assemblyVariable.choices).toEqual(choicesBefore);
      expect(component.assemblyMembers).toEqual(membersBefore);
      expect(addSpy).not.toHaveBeenCalled();
    });
  });

  describe('onReorderedVariableChoice', () => {
    it('should reorder the choices', () => {
      const variable1 = new Variable('id1', 'twoChoices', 'ft', [
        { code: 11, name: 'one 1', order: 1 } as VariableChoice,
        { code: 12, name: 'one 2', order: 2 } as VariableChoice,
      ]);
      component.assemblyVariable = variable1;
      component.assemblyVariables = [component.assemblyVariable];

      component.onReorderedVariableChoice([
        { code: 11, order: 2 },
        { code: 12, order: 1 },
      ]);

      expect(component.assemblyVariable.choices[0].code).toBe(12);
      expect(component.assemblyVariable.choices[1].code).toBe(11);
    });

    it('should not change with no matching code', () => {
      const variable1 = new Variable('id1', 'twoChoices', 'ft', [
        { code: 11, name: 'one 1', order: 1 } as VariableChoice,
        { code: 12, name: 'one 2', order: 2 } as VariableChoice,
      ]);
      component.assemblyVariable = variable1;
      component.assemblyVariables = [component.assemblyVariable];

      component.onReorderedVariableChoice([
        { code: 1111, order: 2 },
        { code: 1222, order: 1 },
      ]);

      expect(component.assemblyVariable.choices[0].code).toBe(11);
      expect(component.assemblyVariable.choices[1].code).toBe(12);
    });

    it('should save the variable with the reordered choices', () => {
      const variable = new Variable('v1', 'sorted', 'ft', [
        { code: 11, name: 'one', order: 1 } as VariableChoice,
        { code: 12, name: 'two', order: 2 } as VariableChoice,
      ]);
      component.assemblyVariable = variable;
      component.assemblyVariables = [variable];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.onReorderedVariableChoice([
        { code: 11, order: 2 },
        { code: 12, order: 1 },
      ]);

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.variables).toEqual([
        {
          id: 'v1',
          name: 'sorted',
          unit: 'ft',
          choices: [
            { code: 12, name: 'two', order: 1 },
            { code: 11, name: 'one', order: 2 },
          ],
        },
      ]);
    });
  });

  describe('onAddedVariableChoice', () => {
    it('should add and save the variable with the new choice', () => {
      const variable1 = new Variable('id1', 'twoChoices', 'ft', [
        { code: 11, name: 'one 1', order: 1 } as VariableChoice,
        { code: 12, name: 'one 2', order: 2 } as VariableChoice,
      ]);
      component.assemblyVariable = variable1;
      component.assemblyVariables = [component.assemblyVariable];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.onAddedVariableChoice({ code: 13, name: 'one 3', order: 3 } as VariableChoice);

      expect(component.assemblyVariable.choices.length).toBe(3);
      expect(component.assemblyVariable.choices[2].code).toBe(13);
      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.variables).toEqual([
        {
          id: 'id1',
          name: 'twoChoices',
          unit: 'ft',
          choices: [
            { code: 11, name: 'one 1', order: 1 },
            { code: 12, name: 'one 2', order: 2 },
            { code: 13, name: 'one 3', order: 3 },
          ],
        },
      ]);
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
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.onDeletedVariableChoice(11);

      expect(component.assemblyVariable.choices).toEqual([{ code: 12, name: 'large', order: 2 }]);

      expect(component.assemblyMembers).toEqual([
        {
          id: 'member-lookup',
          description: 'lookup on size and color',
          memberType: AssemblyMemberType.Lookup,
          lookupVariables: ['size', 'color'],
          items: [
            {
              id: 'c',
              itemId: 'costItemC',
              specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 21, 'red')],
            },
            {
              id: 'd',
              itemId: 'costItemD',
              specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')],
            },
          ],
        },
        expectedEmptyLookupMember(),
        expectedItemMember(),
      ]);

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.members).toEqual([
        expectedLookupMemberDto([
          itemDto('costItemC', [expectedSpec('size', 12, 'large'), expectedSpec('color', 21, 'red')]),
          itemDto('costItemD', [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')]),
        ]),
        expectedEmptyLookupMemberDto(),
        expectedItemMemberDto(),
      ]);
      expect(savedDto.variables).toEqual([
        { id: 'size-id', name: 'size', unit: 'ft', choices: [{ code: 12, name: 'large', order: 2 }] },
        {
          id: 'color-id',
          name: 'color',
          unit: 'ea',
          choices: [
            { code: 21, name: 'red', order: 1 },
            { code: 22, name: 'blue', order: 2 },
          ],
        },
      ]);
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
            {
              id: 'b',
              itemId: 'costItemB',
              specifications: [expectedSpec('size', 11, 'small'), expectedSpec('color', 22, 'blue')],
            },
            {
              id: 'd',
              itemId: 'costItemD',
              specifications: [expectedSpec('size', 12, 'large'), expectedSpec('color', 22, 'blue')],
            },
          ],
        },
        expectedEmptyLookupMember(),
        expectedItemMember(),
      ]);
    });

    it('should remove the variable from lookupVariables of every member that lists it when its last choice is deleted', () => {
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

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

      // each delete saves; the final save carries the fully cleaned-up members
      expect(addSpy).toHaveBeenCalledTimes(2);
      const savedDto = addSpy.mock.calls[1][0] as AssemblyDto;
      expect(savedDto.members).toEqual([
        expectedLookupMemberDto([], ['color']),
        expectedEmptyLookupMemberDto([]),
        expectedItemMemberDto(),
      ]);
      expect(savedDto.variables).toEqual([
        { id: 'size-id', name: 'size', unit: 'ft', choices: [] },
        {
          id: 'color-id',
          name: 'color',
          unit: 'ea',
          choices: [
            { code: 21, name: 'red', order: 1 },
            { code: 22, name: 'blue', order: 2 },
          ],
        },
      ]);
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
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();
      const finishVariable = new Variable('finish-id', 'finish', 'ea', [
        { code: 41, name: 'matte', order: 1 } as VariableChoice,
        { code: 42, name: 'gloss', order: 2 } as VariableChoice,
      ]);
      component.assemblyVariables.push(finishVariable);
      component.assemblyVariable = finishVariable;
      const membersBefore = JSON.parse(JSON.stringify(component.assemblyMembers));

      component.onDeletedVariableChoice(41);

      expect(component.assemblyVariable.choices).toEqual([{ code: 42, name: 'gloss', order: 2 }]);
      expect(component.assemblyMembers).toEqual(membersBefore);

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.members).toEqual(baseFixtureMemberDtos());
      expect(savedDto.variables[2]).toEqual({
        id: 'finish-id',
        name: 'finish',
        unit: 'ea',
        choices: [{ code: 42, name: 'gloss', order: 2 }],
      });
    });

    it('should change nothing when no choice matches the code', () => {
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();
      const membersBefore = JSON.parse(JSON.stringify(component.assemblyMembers));

      component.onDeletedVariableChoice(1111);

      expect(component.assemblyVariable.choices).toEqual([
        { code: 11, name: 'small', order: 1 },
        { code: 12, name: 'large', order: 2 },
      ]);
      expect(component.assemblyMembers).toEqual(membersBefore);
      expect(addSpy).not.toHaveBeenCalled();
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

    it('should renumber the member order and save', () => {
      const first = new AssemblyMember();
      first.id = 'm1';
      first.description = 'one';
      first.order = 2;
      first.items = [];
      const second = new AssemblyMember();
      second.id = 'm2';
      second.description = 'two';
      second.order = 1;
      second.items = [];
      // the rows arrive already in their new order
      component.assemblyMembers = [first, second];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.onMembersRowOrderChange({ previousIndex: 0, currentIndex: 1 });

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.members).toEqual([
        {
          id: 'm1',
          order: 1,
          description: 'one',
          unit: '',
          memberType: AssemblyMemberType.Item,
          formulaMetaData: emptyMetaDataDto,
          items: [],
        },
        {
          id: 'm2',
          order: 2,
          description: 'two',
          unit: '',
          memberType: AssemblyMemberType.Item,
          formulaMetaData: emptyMetaDataDto,
          items: [],
        },
      ]);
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

    it('should renumber the variable order and save', () => {
      const first = new Variable('v1', 'one', 'ft');
      first.order = 2;
      const second = new Variable('v2', 'two', 'ft');
      second.order = 1;
      // the rows arrive already in their new order
      component.assemblyVariables = [first, second];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.onVariablesRowOrderChange({ previousIndex: 0, currentIndex: 1 });

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.variables).toEqual([
        { id: 'v1', name: 'one', unit: 'ft', order: 1, choices: [] },
        { id: 'v2', name: 'two', unit: 'ft', order: 2, choices: [] },
      ]);
    });
  });

  describe('addNewAssemblyMember', () => {
    it('should add and select a new member, and rebuild the type-to-text map for the members table', () => {
      let member = new AssemblyMember();
      member.id = '1';
      member.description = 'desc';
      component.assemblyMembers = [member];
      const translocoService = TestBed.inject(TranslocoService);
      component.tableComponent = new TableComponent(translocoService);

      component.addNewAssemblyMember();

      expect(component.assemblyMembers.length).toBeGreaterThan(0);
      expect(component.assemblyMembers.last().memberType).toBe(AssemblyMemberType.Item);
      // the members table renders member types through the type column's value-to-text map
      expect(component.membersColumnInfos[0].valueToTextMap).toEqual([
        { value: AssemblyMemberType.Item, text: 'costLibrary.createAssembly.normalMemberTypeColumn' },
        { value: AssemblyMemberType.Lookup, text: 'costLibrary.createAssembly.lookupMemberTypeColumn' },
        { value: AssemblyMemberType.PickItem, text: 'costLibrary.createAssembly.pickItemMemberTypeColumn' },
        { value: AssemblyMemberType.PickList, text: 'costLibrary.createAssembly.pickListMemberTypeColumn' },
      ]);
      expect(component.selectedMemberRow).toBeDefined();
      expect(component.selectedMemberIsNew).toBe(true);
      expect(component.showEditMemberPanel).toBe(true);
      // adding a member clears out any selected variable
      expect(component.selectedVariableRow).toBeUndefined();
    });

    it('should flag existing members for update and save the assembly with the new member appended', () => {
      const existing = new AssemblyMember();
      existing.id = 'm0';
      existing.description = 'first';
      existing.items = [];
      component.assemblyMembers = [existing];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.addNewAssemblyMember();

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.members).toEqual([
        {
          id: 'm0',
          description: 'first',
          unit: '',
          memberType: AssemblyMemberType.Item,
          formulaMetaData: emptyMetaDataDto,
          items: [],
          updateMember: true,
        },
        {
          id: component.assemblyMember.id,
          order: 1,
          description: '',
          unit: '',
          memberType: AssemblyMemberType.Item,
          formulaMetaData: emptyMetaDataDto,
          items: [],
          updateMember: false,
        },
      ]);
    });
  });

  describe('addNewVariable', () => {
    it('should add, select and save the new variable', () => {
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.addNewVariable();

      expect(component.assemblyVariables.length).toBe(1);
      const created = component.assemblyVariables[0];
      expect(created.initialValue).toBe(0);
      expect(created.minimum).toBe(0);
      expect(created.maximum).toBe(0);
      expect(created.order).toBe(0);
      expect(component.selectedVariableRow).toBe(created);
      expect(component.selectedVariableIsNew).toBe(true);
      expect(component.showEditVariablePanel).toBe(true);
      // adding a variable clears out any selected member
      expect(component.selectedMemberRow).toBeUndefined();

      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.variables).toEqual([created]);
      expect(savedDto.members).toEqual([]);
    });
  });

  describe('scrolling after adding a member or variable', () => {
    it('should scroll the member table after adding a member and the variable table after adding a variable', () => {
      jest.useFakeTimers();
      const el: any = { scrollTop: 0, scrollHeight: 500 };
      const getByIdSpy = jest.spyOn(document, 'getElementById').mockReturnValue(el);

      component.addNewAssemblyMember();
      jest.runAllTimers();
      expect(getByIdSpy).toHaveBeenCalledWith('assemblyMemberTable');
      expect(el.scrollTop).toBe(500);

      getByIdSpy.mockReturnValue(null as any); // a missing table must be a no-op
      component.addNewVariable();
      jest.runAllTimers();
      expect(getByIdSpy).toHaveBeenCalledWith('assemblyVariableTable');

      jest.useRealTimers();
      getByIdSpy.mockRestore();
    });
  });

  describe('moreMenuItemSelectedOnMember', () => {
    it('should do nothing for non-delete menu items', () => {
      component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
      const showModalSpy = jest.spyOn(component.assemblyMemberDeleteConfirmModal, 'show');
      const member = new AssemblyMember();
      member.id = '1';
      member.description = 'name';
      component.assemblyMembers = [member];

      component.moreMenuItemSelectedOnMember({ row: member, menuItem: MoreKeys.Duplicate });

      expect(showModalSpy).not.toHaveBeenCalled();
      expect(component.assemblyMembers).toEqual([member]);
    });

    it('should show the confirm modal for a member with details, without deleting anything yet', () => {
      component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
      const showModalSpy = jest.spyOn(component.assemblyMemberDeleteConfirmModal, 'show');
      const spyInit = jest.spyOn(component.assemblyMemberDeleteConfirmModal, 'init');
      const assemblyMember = new AssemblyMember();
      assemblyMember.id = '2';
      assemblyMember.description = 'desc';
      assemblyMember.formulaDefinition = 'sqft * 2';
      assemblyMember.memberType = AssemblyMemberType.Item;
      assemblyMember.items = [];
      component.assemblyMembers.push(assemblyMember);

      component.moreMenuItemSelectedOnMember({ row: assemblyMember, menuItem: MoreKeys.Delete });

      expect(showModalSpy).toHaveBeenCalled();
      expect(spyInit).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'costLibrary.deleteMemberModalPopup.deleteConfirmationTitle',
          paragraphs: ['costLibrary.deleteMemberModalPopup.deleteConfirmationDescription'],
        })
      );
      expect(component.assemblyMembers.length).toBe(1);
    });

    it('should delete a member without any details immediately', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.id = '2';
      assemblyMember.memberType = AssemblyMemberType.Item;
      assemblyMember.items = [];
      component.assemblyMember = assemblyMember;
      component.assemblyMembers.push(assemblyMember);
      component.assembly.members = [assemblyMember];

      component.moreMenuItemSelectedOnMember({ row: assemblyMember, menuItem: MoreKeys.Delete });
      expect(component.assemblyMembers.length).toBe(0);

      // deleting a row that is not in the list while a *different* member is current: the current
      // member gets re-selected and its edit panel is (re)shown
      const assemblyMember1 = new AssemblyMember();
      assemblyMember1.id = '3';
      component.assemblyMember = assemblyMember;
      component.showEditMemberPanel = false;
      component.moreMenuItemSelectedOnMember({ row: assemblyMember1, menuItem: MoreKeys.Delete });
      expect(component.selectedMemberRow).toBe(assemblyMember);
      expect(component.showEditMemberPanel).toBe(true);

      // deleting a row that is not in the list while it IS the current member: the edit panel is hidden instead
      component.assemblyMember = assemblyMember1;
      component.showEditMemberPanel = true;
      component.moreMenuItemSelectedOnMember({ row: assemblyMember1, menuItem: MoreKeys.Delete });
      expect(component.showEditMemberPanel).toBe(false);
      expect(component.selectedMemberRow).toBe(assemblyMember); // untouched by this branch

      // deleting a brand new row (no id, no details) that is also not in the list
      const member = new AssemblyMember();
      member.id = '4';
      component.assemblyMember = member;
      component.showEditMemberPanel = false;
      component.moreMenuItemSelectedOnMember({ row: new AssemblyMember(), menuItem: MoreKeys.Delete });
      expect(component.selectedMemberRow).toBe(member);
      expect(component.showEditMemberPanel).toBe(true);
    });

    it('should neither prompt nor delete for an unknown member that has a formula but no id', () => {
      component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
      const showModalSpy = jest.spyOn(component.assemblyMemberDeleteConfirmModal, 'show');
      const assemblyMember = new AssemblyMember();
      assemblyMember.id = undefined;
      assemblyMember.formulaDefinition = 'formula';

      component.moreMenuItemSelectedOnMember({ row: assemblyMember, menuItem: MoreKeys.Delete });

      expect(showModalSpy).not.toHaveBeenCalled();
      expect(component.assemblyMembers.length).toBe(0);
    });

    it('should not throw when the confirm modal is missing', () => {
      component.assemblyMemberDeleteConfirmModal = undefined;
      const assemblyMember = new AssemblyMember();
      assemblyMember.id = '2';
      assemblyMember.description = 'desc';
      assemblyMember.items = [];
      component.assemblyMembers.push(assemblyMember);

      expect(() =>
        component.moreMenuItemSelectedOnMember({ row: assemblyMember, menuItem: MoreKeys.Delete })
      ).not.toThrow();
      expect(component.assemblyMembers.length).toBe(1);
    });

    it('should set up the confirm modal validator', () => {
      component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
      const assemblyMember = new AssemblyMember();
      assemblyMember.id = '2';
      assemblyMember.description = 'desc';
      assemblyMember.items = [];
      component.assemblyMembers.push(assemblyMember);

      component.moreMenuItemSelectedOnMember({ row: assemblyMember, menuItem: MoreKeys.Delete });

      const logic = { value: '  new  ' };
      expect(component.assemblyMemberDeleteConfirmModal.validatorBlur(logic)).toBeTruthy();
      expect(logic.value).toBe('new');
    });

    it('should select the next member when deleting from the front, and clear the selection when the last member is gone', () => {
      const createNewMember = (id: string) => {
        const member = new AssemblyMember();
        member.id = id;
        member.memberType = AssemblyMemberType.Item;
        member.items = [];
        return member;
      };
      const first = createNewMember('m1');
      const second = createNewMember('m2');
      component.assemblyMembers = [first, second];
      component.assemblyMember = first;

      component.moreMenuItemSelectedOnMember({ row: first, menuItem: MoreKeys.Delete });

      expect(component.assemblyMembers).toEqual([second]);
      expect(component.selectedMemberRow).toBe(second);
      expect(component.assemblyMember).toBe(second);

      component.moreMenuItemSelectedOnMember({ row: second, menuItem: MoreKeys.Delete });

      expect(component.assemblyMembers).toEqual([]);
      expect(component.selectedMemberRow).toBeUndefined();
      expect(component.assemblyMember).toBeUndefined();
      expect(component.showEditMemberPanel).toBe(false);
    });

    it('should clamp the selection to the last member when the deleted member was last', () => {
      const createNewMember = (id: string) => {
        const member = new AssemblyMember();
        member.id = id;
        member.memberType = AssemblyMemberType.Item;
        member.items = [];
        return member;
      };
      const first = createNewMember('m1');
      const second = createNewMember('m2');
      component.assemblyMembers = [first, second];
      component.assemblyMember = second;

      component.moreMenuItemSelectedOnMember({ row: second, menuItem: MoreKeys.Delete });

      expect(component.assemblyMembers).toEqual([first]);
      expect(component.selectedMemberRow).toBe(first);
      expect(component.assemblyMember).toBe(first);
    });
  });

  describe('assemblyMemberDeleteConfirmOk', () => {
    it('should call the repository delete only for members that have an id, across successive confirms', () => {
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
      component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
      expect(component.assemblyMembers.length).toEqual(3);

      const deleteByIdSpy = jest.spyOn(assemblyFormulaRepositoryStub, 'deleteAssemblyMemberById').mockClear();
      component.moreMenuItemSelectedOnMember({ row: member, menuItem: MoreKeys.Delete });
      component.assemblyMemberDeleteConfirmOk();
      expect(component.assemblyMembers.length).toEqual(2);
      expect(deleteByIdSpy).toHaveBeenCalledWith('1');

      // a member without an id is removed locally without a repository delete
      component.assemblyMember = member1;
      component.moreMenuItemSelectedOnMember({ row: member1, menuItem: MoreKeys.Delete });
      component.assemblyMemberDeleteConfirmOk();
      expect(component.assemblyMembers.length).toEqual(1);
      expect(deleteByIdSpy).toHaveBeenCalledTimes(1);
    });

    it('should delete exactly the member that was pending confirmation', () => {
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

      const showModalSpy = jest.spyOn(component.assemblyMemberDeleteConfirmModal, 'show');

      component.moreMenuItemSelectedOnMember({ row: member1, menuItem: MoreKeys.Duplicate });
      expect(showModalSpy).not.toHaveBeenCalled();

      component.moreMenuItemSelectedOnMember({ row: member1, menuItem: MoreKeys.Delete });
      expect(showModalSpy).toHaveBeenCalled();

      // confirming deletes exactly the member the menu was opened on
      component.assemblyMemberDeleteConfirmOk();
      expect(component.assemblyMembers).toEqual([member]);
    });

    it('should remove the confirmed member, reselect the next one, and save the assembly to the facade without it', () => {
      const removed = new AssemblyMember();
      removed.id = 'm-removed';
      removed.description = 'removed';
      removed.items = [];
      const kept = new AssemblyMember();
      kept.id = 'm-kept';
      kept.description = 'kept';
      kept.items = [];
      component.assemblyMembers = [removed, kept];
      component.assemblyMemberDeleteConfirmModal = new BsConfirmModalComponent();
      component.moreMenuItemSelectedOnMember({ row: removed, menuItem: MoreKeys.Delete });
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();
      const repoDeleteSpy = jest.spyOn(assemblyFormulaRepositoryStub, 'deleteAssemblyMemberById').mockClear();

      component.assemblyMemberDeleteConfirmOk();

      expect(component.assemblyMembers).toEqual([kept]);
      expect(component.selectedMemberRow).toBe(kept);
      expect(repoDeleteSpy).toHaveBeenCalledWith('m-removed');
      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.members).toEqual([
        {
          id: 'm-kept',
          description: 'kept',
          unit: '',
          memberType: AssemblyMemberType.Item,
          formulaMetaData: emptyMetaDataDto,
          items: [],
        },
      ]);
    });
  });

  describe('moreMenuItemSelectedOnVariable', () => {
    it('should do nothing for non-delete menu items', () => {
      const variable = new Variable();
      variable.id = 'x';
      component.assemblyVariables = [variable];
      component.assembly.formulaMetaData = new FormulaMetaData();

      component.moreMenuItemSelectedOnVariable({ row: variable, menuItem: MoreKeys.Duplicate });

      expect(component.assemblyVariables).toEqual([variable]);
    });

    it('should show the not-allowed modal (with title) when a member formula uses the variable', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = [];
      const member = new AssemblyMember();
      member.id = 'm-uses';
      member.formulaMetaData = new FormulaMetaData();
      member.formulaMetaData.variablesUsed = ['usedVar'];
      component.assemblyMembers = [member];
      const usedVariable = new Variable('used-1', 'usedVar', 'ft');
      component.assemblyVariables = [usedVariable];
      component.assemblyVariableDeleteNotAllowedModal = new BsSimpleModalComponent();
      const spyInit = jest.spyOn(component.assemblyVariableDeleteNotAllowedModal, 'init');

      component.moreMenuItemSelectedOnVariable({ row: usedVariable, menuItem: MoreKeys.Delete });

      expect(spyInit).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'costLibrary.deleteVariableModalPopup.deleteNotAllowedTitle',
          paragraphs: ['costLibrary.deleteVariableModalPopup.deleteConfirmationDescriptionInUseAssemblyMember'],
        })
      );
      expect(component.assemblyVariables).toEqual([usedVariable]);
    });

    it('should show the not-allowed modal when the assembly formula uses the variable', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = ['usedVar'];
      const usedVariable = new Variable('used-1', 'usedVar', 'ft');
      component.assemblyVariables = [usedVariable];
      component.assemblyVariableDeleteNotAllowedModal = new BsSimpleModalComponent();
      const spyInit = jest.spyOn(component.assemblyVariableDeleteNotAllowedModal, 'init');

      component.moreMenuItemSelectedOnVariable({ row: usedVariable, menuItem: MoreKeys.Delete });

      expect(spyInit).toHaveBeenCalledWith(
        expect.objectContaining({
          paragraphs: ['costLibrary.deleteVariableModalPopup.deleteConfirmationDescriptionInUseAssembly'],
        })
      );
      expect(component.assemblyVariables).toEqual([usedVariable]);
    });

    it('should not throw when the not-allowed modal is missing (formula usage)', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = ['usedVar'];
      const usedVariable = new Variable('used-1', 'usedVar', 'ft');
      component.assemblyVariables = [usedVariable];
      component.assemblyVariableDeleteNotAllowedModal = undefined as any;

      expect(() =>
        component.moreMenuItemSelectedOnVariable({ row: usedVariable, menuItem: MoreKeys.Delete })
      ).not.toThrow();
      expect(component.assemblyVariables).toEqual([usedVariable]);
    });

    it('should show the not-allowed modal when a member lookup table uses the variable', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = [];
      const member = new AssemblyMember();
      member.id = 'm-uses';
      member.lookupVariables = ['usedVar'];
      member.memberType = AssemblyMemberType.Lookup;
      component.assemblyMembers = [member];
      const usedVariable = new Variable('used-1', 'usedVar', 'ft');
      component.assemblyVariables = [usedVariable];
      component.assemblyVariableDeleteNotAllowedModal = new BsSimpleModalComponent();
      const spyInit = jest.spyOn(component.assemblyVariableDeleteNotAllowedModal, 'init');

      component.moreMenuItemSelectedOnVariable({ row: usedVariable, menuItem: MoreKeys.Delete });

      expect(spyInit).toHaveBeenCalledWith(
        expect.objectContaining({
          paragraphs: ['costLibrary.deleteVariableModalPopup.deleteConfirmationDescriptionInUseLookupAssemblyMember'],
        })
      );
      expect(component.assemblyVariables).toEqual([usedVariable]);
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

      component.assemblyVariableDeleteNotAllowedModal = new BsSimpleModalComponent();
      const notAllowedInitSpy = jest.spyOn(component.assemblyVariableDeleteNotAllowedModal, 'init');
      component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
      const confirmShowSpy = jest.spyOn(component.assemblyVariableDeleteConfirmModal, 'show');

      expect(() =>
        component.moreMenuItemSelectedOnVariable({ row: variable, menuItem: MoreKeys.Delete })
      ).not.toThrow();

      expect(notAllowedInitSpy).not.toHaveBeenCalled();
      expect(confirmShowSpy).toHaveBeenCalled();
    });

    it('should fall through safely when there are no assembly members', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      component.assembly.formulaMetaData.variablesUsed = [];
      component.assemblyMembers = undefined as any;

      // give the variable a detail so it routes to the confirm modal (not an immediate delete,
      // which would crash on the null assemblyMembers during patch/save)
      const variable = new Variable();
      variable.id = 'lone';
      variable.name = 'lone';
      variable.note = 'has-detail';
      component.assemblyVariables = [variable];
      component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
      const confirmShowSpy = jest.spyOn(component.assemblyVariableDeleteConfirmModal, 'show');

      component.moreMenuItemSelectedOnVariable({ row: variable, menuItem: MoreKeys.Delete });

      expect(confirmShowSpy).toHaveBeenCalled();
      expect(component.assemblyVariables).toEqual([variable]);
    });

    it('should open the confirm modal for a variable with details, without deleting anything yet', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      const variable = new Variable();
      variable.id = 'v-detail';
      variable.name = 'name';
      variable.note = 'note';
      component.assemblyVariables = [variable];
      component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
      const showSpy = jest.spyOn(component.assemblyVariableDeleteConfirmModal, 'show');

      component.moreMenuItemSelectedOnVariable({ row: variable, menuItem: MoreKeys.Delete });

      expect(component.assemblyVariableDeleteConfirmModal.okText).toBe('delete');
      expect(showSpy).toHaveBeenCalled();
      expect(component.assemblyVariables).toEqual([variable]);
    });

    it('should not throw when the confirm modal is not available (variable with details)', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      const variable = new Variable();
      variable.id = 'v-detail';
      variable.name = 'name';
      variable.note = 'note';
      component.assemblyVariables = [variable];
      component.assemblyVariableDeleteConfirmModal = undefined as any;

      expect(() =>
        component.moreMenuItemSelectedOnVariable({ row: variable, menuItem: MoreKeys.Delete })
      ).not.toThrow();
      expect(component.assemblyVariables).toEqual([variable]);
    });

    it('should set up the confirm modal validator (trims input, returns true)', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      const variable = new Variable();
      variable.id = 'v-blur';
      variable.name = 'name';
      variable.note = 'note';
      component.assemblyVariables = [variable];
      component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();

      component.moreMenuItemSelectedOnVariable({ row: variable, menuItem: MoreKeys.Delete });

      const logic = { value: '  word  ' };
      expect(component.assemblyVariableDeleteConfirmModal.validatorBlur(logic)).toBe(true);
      expect(logic.value).toBe('word');
    });

    it('should delete a variable without details immediately when it is not in use', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      const variable = new Variable();
      variable.id = 'v-plain';
      variable.name = 'plain';
      component.assemblyVariable = variable;
      component.assemblyVariables = [variable];
      component.showEditVariablePanel = true;

      component.moreMenuItemSelectedOnVariable({ row: variable, menuItem: MoreKeys.Delete });

      expect(component.assemblyVariables).toEqual([]);
      expect(component.assemblyVariable).toBeUndefined();
      expect(component.showEditVariablePanel).toBe(false);
    });

    it('should clamp the selection to the previous variable after deleting the last one', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      const v0 = new Variable();
      v0.id = '0';
      v0.name = 'a';
      const v1 = new Variable();
      v1.id = '1';
      v1.name = 'b';
      component.assemblyVariables = [v0, v1];

      component.moreMenuItemSelectedOnVariable({ row: v1, menuItem: MoreKeys.Delete }); // index becomes length, clamps to length-1

      expect(component.selectedVariableRow).toBe(v0);
      expect(component.assemblyVariable).toBe(v0);
    });

    it('should select the same index when deleting a non-last variable', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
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

      component.moreMenuItemSelectedOnVariable({ row: v0, menuItem: MoreKeys.Delete }); // index 0 stays < length

      expect(component.selectedVariableRow).toBe(v1);
      expect(component.assemblyVariable).toBe(v1);
    });

    it('should save the assembly to the facade after an immediate delete', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      const keep = new Variable('v-keep', 'keep', 'ft');
      const remove = new Variable('v-remove', 'remove', 'ft');
      component.assemblyVariables = [remove, keep];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.moreMenuItemSelectedOnVariable({ row: remove, menuItem: MoreKeys.Delete });

      expect(component.assemblyVariables).toEqual([keep]);
      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.variables).toEqual([{ id: 'v-keep', name: 'keep', unit: 'ft', choices: [] }]);
    });
  });

  describe('assemblyVariableDeleteConfirmOk', () => {
    it('should delete exactly the variable that was pending confirmation', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      const variable = new Variable();
      variable.id = '1';
      variable.name = 'name';
      variable.note = 'note';
      const variable1 = new Variable();
      variable1.id = '2';
      variable1.name = 'name1';
      const variable2 = new Variable();
      variable2.id = '3';
      variable2.name = 'name2';
      component.assemblyVariables = [variable, variable1, variable2];
      component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.moreMenuItemSelectedOnVariable({ row: variable, menuItem: MoreKeys.Delete });
      component.assemblyVariableDeleteConfirmOk();

      expect(component.assemblyVariables).toEqual([variable1, variable2]);
      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.variables).toEqual([
        { id: '2', name: 'name1', unit: '', choices: [] },
        { id: '3', name: 'name2', unit: '', choices: [] },
      ]);
    });

    it('should clear the selected variable and hide the edit panel when the last variable is confirmed deleted', () => {
      component.assembly.formulaMetaData = new FormulaMetaData();
      const variable = new Variable();
      variable.id = '1';
      variable.name = 'name';
      variable.note = 'has-detail';
      component.assemblyVariables = [variable];
      component.assemblyVariableDeleteConfirmModal = new BsConfirmModalComponent();
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.moreMenuItemSelectedOnVariable({ row: variable, menuItem: MoreKeys.Delete });
      component.assemblyVariableDeleteConfirmOk();

      expect(component.assemblyVariables).toEqual([]);
      expect(component.assemblyVariable).toBeUndefined();
      expect(component.showEditVariablePanel).toBe(false);
      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.variables).toEqual([]);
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

      component.onFormulaDefinitionChanged(changes, false);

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
      component.onFormulaDefinitionChanged(changes);
      expect(component.assembly.formulaDefinition).toBe('2 + 2'); // matching id -> definition applied

      component.assembly = undefined;
      expect(() => component.onFormulaDefinitionChanged(changes, true)).not.toThrow();
    });

    it('should save when formulaMetaData has no definition error and validate when it does', () => {
      const member = new AssemblyMember();
      member.id = 'm-fmd';
      member.formulaMetaData = new FormulaMetaData();
      component.assembly.id = 'asm-fmd';
      component.assemblyMembers = [member];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      // member change (id !== assembly.id) with metadata lacking error -> assembly is saved
      const okChanges = new FormulaDefinitionChanges('m-fmd');
      okChanges.formulaMetaData = new FormulaMetaData();
      okChanges.formulaMetaData.hasDefinitionError = false;
      component.onFormulaDefinitionChanged(okChanges, false);
      expect(addSpy).toHaveBeenCalled();
      expect((addSpy.mock.calls[0][0] as AssemblyDto).id).toBe('asm-fmd');

      // member change with metadata error -> the formula is re-validated through the engine
      const validateSpy = jest.spyOn(formulaEngineManagerStub, 'validateFormula').mockClear();
      const errChanges = new FormulaDefinitionChanges('m-fmd');
      errChanges.formulaMetaData = new FormulaMetaData();
      errChanges.formulaMetaData.hasDefinitionError = true;
      component.onFormulaDefinitionChanged(errChanges, false);
      expect(validateSpy).toHaveBeenCalledWith(expect.objectContaining({ id: 'm-fmd' }));
    });

    it('should validate the assembly when its own unit type does not match', () => {
      component.assembly.id = 'asm-unit';
      component.assembly.unit = 'sqft';
      const validateSpy = jest.spyOn(formulaEngineManagerStub, 'validateFormula').mockClear();
      const changes = new FormulaDefinitionChanges('asm-unit');
      changes.unit = 'acre';

      component.onFormulaDefinitionChanged(changes, false);

      expect(component.assembly.unit).toBe('acre');
      expect(validateSpy).toHaveBeenCalledWith(expect.objectContaining({ id: 'asm-unit', unit: 'acre' }));
    });
  });

  describe('assembly formula validation (metadata mapping)', () => {
    it('should map errors and clear metadata when no variables and no errors', () => {
      jest.spyOn(FormulaEngineManager, 'errorMessagesToString').mockReturnValue('err');
      component.assembly.id = 'asm-v';
      component.assembly.formulaMetaData = new FormulaMetaData();

      // case 1: errors present, variablesReferenced present -> metadata kept, errors mapped
      const engineSpy = jest.spyOn(formulaEngineManagerStub, 'validateFormula').mockReturnValue(
        of(
          Object.assign(new CompiledFormulaResult(), {
            variablesReferenced: ['v'],
            errors: [{} as any],
            isProcedure: false,
          })
        )
      );
      const errorChanges = new FormulaDefinitionChanges('asm-v');
      errorChanges.formulaDefinition = 'x';
      component.onFormulaDefinitionChanged(errorChanges, false);
      expect(component.assembly.formulaMetaData.errors).toEqual(['err']);
      expect(component.assembly.formulaMetaData.hasDefinitionError).toBe(true);
      expect(component.assembly.formulaMetaData.variablesUsed).toEqual(['v']);

      // case 2: no variables, no errors -> metadata becomes null then rebuilt empty, and the assembly is saved
      engineSpy.mockReturnValue(
        of(
          Object.assign(new CompiledFormulaResult(), {
            variablesReferenced: [],
            errors: [],
            isProcedure: false,
          })
        )
      );
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();
      const cleanChanges = new FormulaDefinitionChanges('asm-v');
      cleanChanges.formulaDefinition = '';
      component.onFormulaDefinitionChanged(cleanChanges, false);
      expect(component.assembly.formulaMetaData.hasDefinitionError).toBe(false);
      expect(addSpy).toHaveBeenCalledTimes(1);
      engineSpy.mockRestore();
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
      expect(component.assembly.id).toBe('1234'); // a falsy input is a no-op

      let assembly = new Assembly();
      assembly.id = '1';
      assembly.code = '1';
      const assemblyMember = new AssemblyMember();
      const assemblyMembers = [];
      assemblyMember.description = 'test';
      assemblyMember.formulaDefinition = 'sqft * 2';
      assemblyMember.memberType = AssemblyMemberType.Item;
      assemblyMembers.push(assemblyMember);
      const assemblyVariable = new Variable();
      const assemblyVariables = [];
      assemblyVariable.name = 'variable 1';
      assemblyVariables.push(assemblyVariable);
      assemblyVariables.push(assemblyVariable);
      assembly.variables = assemblyVariables;
      assembly.members = assemblyMembers;

      const spy = TestBed.inject(FormulaEngineManager);
      jest.spyOn(spy, 'validateFormula').mockReturnValue(of(result) as any);

      component.setAssembly = assembly;
      expect(component.assembly).toBeDefined();
      expect(component.assembly.id).toBe('1');
      expect(component.assembly.formulaDefinition).toBe(''); // undefined definition is normalized to ""
      expect(component.assemblyMembers.length).toBe(1);
      expect(component.assemblyMembers[0].description).toBe('test');
      // the same variable instance was pushed twice - both entries survive into assemblyVariables as-is
      expect(component.assemblyVariables.length).toBe(2);
      // the mocked engine result carries errors and referenced variables into the assembly's own metadata
      expect(component.assembly.formulaMetaData.hasDefinitionError).toBe(true);
      expect(component.assembly.formulaMetaData.variablesUsed).toEqual(['variable1', 'variable2', 'variable3']);
      // every assembly member is validated the same way
      expect(component.assemblyMembers[0].formulaMetaData.hasDefinitionError).toBe(true);

      assembly = new Assembly();
      assembly.id = '1';
      assembly.code = '1';
      assembly.formulaDefinition = '10 * 2';
      assembly.formulaMetaData = new FormulaMetaData();
      assembly.variables = undefined;

      component.setAssembly = assembly;
      expect(component.assembly).toBeDefined();
      expect(component.assembly.formulaDefinition).toBe('10 * 2'); // an explicit definition is left as-is
      // a new assembly with no members/variables replaces the previous ones entirely
      expect(component.assemblyMembers.length).toBe(0);
      expect(component.assemblyVariables.length).toBe(0);
      // the fresh formulaMetaData passed in is still overwritten by the (re)validation triggered by setAssembly
      expect(component.assembly.formulaMetaData.hasDefinitionError).toBe(true);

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
      assemblyMember.id = 'memberId1';
      assemblyMember.description = 'test';
      assemblyMember.formulaDefinition = 'sqft * 2';
      assemblyMember.memberType = AssemblyMemberType.Item;

      const assemblyVariable = new Variable();
      assemblyVariable.name = 'variable 1';
      assemblyVariable.id = 'variableId1';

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
      // the stale selections are left untouched rather than being re-pointed at the non-matching rows
      expect(component.selectedMemberRow).toBe(oldMember);
      expect(component.selectedVariableRow).toBe(oldVariable);
      expect(component.showEditMemberPanel).toBeFalsy();
      expect(component.showEditVariablePanel).toBeFalsy();
    });

    it('should initialize the assembly members from the assembly input', () => {
      const assembly = new Assembly();
      assembly.id = '1234';
      assembly.formulaMetaData = new FormulaMetaData();
      assembly.variables = [];

      let member1 = new AssemblyMember();
      member1.id = undefined;
      member1.description = 'name1';
      member1.unit = 'sqft';
      member1.order = 1;
      member1.formulaMetaData = new FormulaMetaData();

      let member2 = new AssemblyMember();
      member2.id = '2';
      member2.description = 'name2';
      member2.unit = 'sqft';
      member2.order = 2;

      assembly.members = [member1, member2];
      component.assemblyMembers = [];

      component.setAssembly = assembly;

      expect(component.assemblyMembers.length).toEqual(2);
      expect(component.assemblyMembers[0].description).toBe('name1');
      expect(component.assemblyMembers[1].description).toBe('name2');
    });

    it('should default missing formulaMetaData and memberType on the assembly members', () => {
      const member = new AssemblyMember();
      member.id = 'init-m';
      member.formulaDefinition = undefined as any;
      member.formulaMetaData = undefined as any;
      member.memberType = undefined as any;
      member.order = 0;
      const assembly = new Assembly();
      assembly.id = 'asm-defaults';
      assembly.members = [member];
      assembly.variables = [];
      assembly.formulaMetaData = new FormulaMetaData();

      component.setAssembly = assembly;

      const initialized = component.assemblyMembers[0];
      expect(initialized.formulaDefinition).toBe('');
      expect(initialized.formulaMetaData).toBeInstanceOf(FormulaMetaData);
      expect(initialized.memberType).toBe(AssemblyMemberType.Item);
    });

    it('should not save when the validated metadata is the same as the old (no wasted assembly-wide save)', () => {
      const engineSpy = jest.spyOn(formulaEngineManagerStub, 'validateFormula').mockReturnValue(
        of(
          Object.assign(new CompiledFormulaResult(), {
            variablesReferenced: [],
            errors: [],
            isProcedure: false,
          })
        )
      );
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();
      const md = new FormulaMetaData();
      md.isProcedure = false;
      md.variablesUsed = [];
      md.hasDefinitionError = false;
      md.errors = [];
      const assembly = new Assembly();
      assembly.id = 'same';
      assembly.formulaDefinition = '';
      assembly.unit = 'ea';
      assembly.formulaMetaData = md;
      assembly.variables = [];
      assembly.members = [];

      // the assembly input validates every formula; identical metadata must not trigger a save
      component.setAssembly = assembly;

      expect(addSpy).not.toHaveBeenCalled();
      engineSpy.mockRestore();
    });
  });

  describe('onUpdateMemberItem', () => {
    it('should apply the member changes and save the updated member to the facade', () => {
      const member = new AssemblyMember();
      member.id = 'm1';
      member.description = 'old';
      member.items = [];
      component.assemblyMember = member;
      component.assemblyMembers = [member];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      const changed = new AssemblyMember();
      changed.id = 'm1';
      changed.description = 'new desc';
      changed.items = [];
      component.onUpdateMemberItem(changed);

      expect(member.description).toBe('new desc');
      expect(addSpy).toHaveBeenCalledTimes(1);
      const savedDto = addSpy.mock.calls[0][0] as AssemblyDto;
      expect(savedDto.members).toEqual([
        {
          id: 'm1',
          description: 'new desc',
          unit: '',
          memberType: AssemblyMemberType.Item,
          formulaMetaData: emptyMetaDataDto,
          items: [],
        },
      ]);
    });

    it('should not reassign the selected variable on save when the current variable id is unknown', () => {
      const variable = new Variable();
      variable.id = 'sel-var';
      component.assembly.variables = [variable];
      component.assemblyVariables = [variable];

      const member = new AssemblyMember();
      member.id = 'm-save';
      member.items = [];
      component.assemblyMember = member;
      component.assemblyMembers = [member];

      const other = new Variable();
      other.id = 'not-in-list';
      component.assemblyVariable = other;
      const before = component.selectedVariableRow;

      component.onUpdateMemberItem(member);

      // no matching variable found, so selectedVariableRow remains whatever it was
      expect(component.selectedVariableRow).toBe(before);
      expect(component.assemblyVariable).toBe(other);
    });
  });

  describe('onSetMemberItem', () => {
    it('on Item Add', () => {
      const itemDto = new ItemDto();
      itemDto.id = '1';
      itemDto.code = 'code';
      itemDto.description = 'desc';
      itemDto.takeoffUnit = 'ft';

      const assemblyMemberData = BrowserListItem.createFromItemDto(itemDto, '');

      component.assembly.wbsItemsByCode = {};

      component.assemblyMember = new AssemblyMember();
      component.assemblyMembers = [component.assemblyMember];
      const addSpy = jest.spyOn(assembliesFacadeStub, 'addAssembly').mockClear();

      component.onSetMemberItem(assemblyMemberData);
      expect(component.assemblyMember.description).toBe('desc');
      expect(component.assemblyMember.code).toBe('code');
      expect(component.assemblyMember.costLibraryItemDescription).toBe('desc');
      expect(component.assemblyMember.costLibraryItemCode).toBe('code');
      expect(component.assemblyMember.unit).toBe('ft');

      expect(component.assemblyMember.items.length).toBe(1);
      expect(component.assemblyMember.items[0].costLibraryItemDescription).toBe('desc');
      expect(component.assemblyMember.items[0].costLibraryItemCode).toBe('code');
      expect(component.assemblyMember.items[0].itemId).toBe('1');
      expect(component.assemblyMember.items[0].costLibraryItemUnit).toBe('ft');

      // the member change is saved to the facade
      expect(addSpy).toHaveBeenCalled();
    });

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
      expect(component.assemblyMember.code).toBe('');
      expect(component.assemblyMember.costLibraryItemCode).toBe('');
      expect(component.assemblyMember.costLibraryItemDescription).toBe('');
    });
  });

  describe('removeWbsHierarchyIds', () => {
    it('should remove deleted wbses', () => {
      let emitted = false;
      component.wbsLoaded.subscribe(() => (emitted = true));

      component.removeWbsHierarchyIds = undefined;
      expect(emitted).toBe(false); // a falsy input is a no-op and does not emit

      let wbsItem = new WbsItem();
      wbsItem.id = '001';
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
      expect(emitted).toBe(true);
    });

    it('should iterate wbsItemsByCode when ids passed but no hierarchy match', () => {
      const wbsItem = new WbsItem();
      wbsItem.id = '001';
      wbsItem.wbsType = new WbsType();
      wbsItem.wbsType.code = 'codeA';
      wbsItem.wbsType.wbsHierarchyId = 'hierA';
      component.assembly.wbsItemsByCode = { ['codeA']: wbsItem };

      let emitted = false;
      component.wbsLoaded.subscribe(() => (emitted = true));
      // id present but doesn't match wbsHierarchyId, so the inner match check is false
      component.removeWbsHierarchyIds = ['other-hier'];

      expect(emitted).toBe(true);
      expect(component.assembly.wbsItemsByCode['codeA']).toBe(wbsItem);
    });

    it('should still emit when the assembly has no wbsItemsByCode', () => {
      component.assembly.wbsItemsByCode = undefined as any;
      let emitted = false;
      component.wbsLoaded.subscribe(() => (emitted = true));

      component.removeWbsHierarchyIds = ['anything'];

      expect(emitted).toBe(true);
    });
  });

  describe('toggle', () => {
    it('should return the toggle item as-is when there is nothing selected to clear', () => {
      component.assemblyToggleItem = new AssemblyToggleItem();
      component.assemblyToggleItem.variable = false;
      component.selectedMemberRow = undefined;
      component.selectedVariableRow = undefined;

      const toggle = component.toggle;

      expect(toggle).toBe(component.assemblyToggleItem);
      expect(component.selectedMemberRow).toBeUndefined();
      expect(component.selectedVariableRow).toBeUndefined();
    });

    it('should clear the selected member when the member toggle is off', () => {
      component.assemblyToggleItem.assemblyMember = false;
      const member = new AssemblyMember();
      member.id = 'sel-m';
      component.selectedMemberRow = member;
      component.assemblyMember = member;
      component.showEditMemberPanel = true;

      const toggle = component.toggle;

      expect(toggle).toBe(component.assemblyToggleItem);
      expect(component.selectedMemberRow).toBeUndefined();
      expect(component.assemblyMember).toBeUndefined();
      expect(component.showEditMemberPanel).toBe(false);
    });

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

    it('should leave a selected variable untouched when the variable toggle is on', () => {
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

  describe('tableGetRowInfo', () => {
    it('getIconInfo callback should return the formula icon info for a member', () => {
      const member = new AssemblyMember();
      member.formulaDefinition = 'x';
      member.formulaMetaData = new FormulaMetaData();

      const result = component.tableGetRowInfo.getIconInfo(member);

      expect(result).toEqual(FormulaMetaData.getIconInfo(member.formulaDefinition, member.formulaMetaData));
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
