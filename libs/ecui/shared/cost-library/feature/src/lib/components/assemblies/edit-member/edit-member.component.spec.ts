import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection, SimpleChange, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AssemblyMember,
  AssemblyMemberItem,
  AssemblyMemberType,
  BrowserListItem,
  Item,
  LibraryData,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { CompiledFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import {
  UnitDto,
  UnitOfMeasureAndMetadata,
  UnitRepository,
  UnitWithCode,
} from '@hcworkspace/ecui/shared/units/data-access';
import { WbsHierarchy, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  AutoCompleteComponent,
  BsComponentModalComponent,
  InputLabelComponent,
  MoreKeys,
  SnackbarEntryMessageType,
  TabComponent,
  TabsComponent,
  TextInputComponent,
} from '@hcworkspace/ecui/ui-common';
import { EditFormulaDefinitionComponent } from '../edit-formula-definition/edit-formula-definition.component';
import { AssembliesFormulaCalculatorComponent } from '@hcworkspace/ecui/shared/assemblies-formula-calculator/feature';
import { ItemLookupTableComponent } from '../item-lookup-table/item-lookup-table.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { EditAssemblyMemberComponent } from './edit-member.component';
import { FormulaDefinitionChanges } from '@hcworkspace/ecui/shared/formulas/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('EditAssemblyMemberComponent', () => {
  let component: EditAssemblyMemberComponent;
  let fixture: ComponentFixture<EditAssemblyMemberComponent>;
  let featureFlagsApi: FeatureFlagsApi;
  const units = new UnitOfMeasureAndMetadata();
  let unit = new UnitDto();
  unit.code = 'sqft';
  units.uom = new Array<UnitDto>();
  units.uom.push(unit);
  unit = new UnitDto();
  unit.code = 'meter';
  units.uom.push(unit);
  const unitsFromUnitRepository = units.uom.map((dto) => new UnitWithCode(dto.code, undefined));
  //   const unitsFacadeStub = <any>{
  //     get allUnitOfMeasureAndMetadata$() {
  //       return of(units);
  //     },
  //     loadAllUnitOfMeasureAndMetadata() {}
  //   };

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of(unitsFromUnitRepository);
    },
  };

  const formulaEngineManagerStub = <any>{
    validateFormula(formula: any) {
      return of([new CompiledFormulaResult()]);
    },
    assemblyFormulaRepository: <any>{
      deleteAssembly(assembly: any) {
        return;
      },
      deleteAssemblyMemberById(id: any) {
        return;
      },
    },
    deleteAssemblyMemberById: <any>{
      deleteAssembly(assembly: any) {
        return;
      },
    },
  };

  beforeEach(async () => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,

      get flagsLoaded$() {
        return of(true);
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        EditAssemblyMemberComponent,
        AutoCompleteComponent,
        TabComponent,
        TabsComponent,
        BsComponentModalComponent,
        TextInputComponent,
        InputLabelComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        FormsModule,
      ],
      providers: [
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        //{ provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: FormulaEngineManager, useFactory: () => formulaEngineManagerStub },
        provideZoneChangeDetection(),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    });

    // EditAssemblyMemberComponent is standalone and imports its child components
    // directly. Swap the heavy children for mocks so this spec stays focused on the
    // member component (matching the previous behaviour where these were unknown
    // elements ignored via NO_ERRORS_SCHEMA).
    TestBed.overrideComponent(EditAssemblyMemberComponent, {
      remove: {
        imports: [AssembliesFormulaCalculatorComponent, EditFormulaDefinitionComponent, ItemLookupTableComponent],
      },
      add: {
        imports: [
          MockComponent(AssembliesFormulaCalculatorComponent),
          MockComponent(EditFormulaDefinitionComponent),
          MockComponent(ItemLookupTableComponent),
        ],
      },
    });

    await TestBed.compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditAssemblyMemberComponent);
    component = fixture.componentInstance;
    component.assemblyMember = new AssemblyMember();
    component.autoSelectGeneralTab = false;
    fixture.detectChanges();
  });

  describe('initializeFromAssemblyMember', () => {
    it('should initialize component state from the assembly member', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.code = '01';
      assemblyMember.description = 'item1';
      assemblyMember.unit = 'unit';
      assemblyMember.formulaDefinition = 'formula';
      component.assemblyMember = assemblyMember;
      component.setAssemblyMember = assemblyMember;
      component.autoSelectGeneralTab = true;
      component.set_variables = [];
      component.initializeFromAssemblyMember(assemblyMember);
      fixture.detectChanges();

      expect(component).toBeTruthy();
      expect(component.itemDescriptionLogic.value).toBe('item1');

      assemblyMember.code = undefined;
      component.initializeFromAssemblyMember(assemblyMember);

      expect(component.itemDescriptionLogic.value).toBe('item1');
    });

    it('should create a fresh AssemblyMember when called with a falsy member', () => {
      component.initializeFromAssemblyMember(undefined);

      expect(component.assemblyMember).toBeInstanceOf(AssemblyMember);
      expect(component.assemblyMember.description).toBeUndefined();
    });

    it('should keep the unit mismatch warning when re-initialized with a member whose unit still mismatches its item', () => {
      // Simulates the store round-trip re-feeding the member after a unit change is saved:
      // the warning must survive re-initialization instead of being cleared moments after it appears.
      const item = new Item();
      item.id = '1';
      item.takeoffUnit = 'ft';
      item.description = 'widget';
      component.library = new LibraryData();
      component.library.items = [item];
      (component as any).costLibraryItems = component.library.items;

      const assemblyMember = new AssemblyMember();
      assemblyMember.unit = 'cuyd';
      const assemblyMemberItem = new AssemblyMemberItem();
      assemblyMemberItem.itemId = '1';
      assemblyMember.items = [assemblyMemberItem];

      component.initializeFromAssemblyMember(assemblyMember);

      expect(component.warningMessage).toBe('costLibrary.createAssembly.unitTypeMisMatchErrorMessage');
    });

    it('should not warn on re-init when the formula unit is empty even if the item has a takeoff unit', () => {
      // Clearing the formula leaves an empty unit; an unset unit is not a mismatch and must not warn.
      const item = new Item();
      item.id = '1';
      item.takeoffUnit = 'sqft';
      component.library = new LibraryData();
      component.library.items = [item];
      (component as any).costLibraryItems = component.library.items;

      const assemblyMember = new AssemblyMember();
      assemblyMember.unit = '';
      const assemblyMemberItem = new AssemblyMemberItem();
      assemblyMemberItem.itemId = '1';
      assemblyMember.items = [assemblyMemberItem];

      component.initializeFromAssemblyMember(assemblyMember);

      expect(component.warningMessage).toBe('');
    });

    it('should clear the warning when re-initialized with a member whose unit matches its item', () => {
      const item = new Item();
      item.id = '1';
      item.takeoffUnit = 'sqft';
      component.library = new LibraryData();
      component.library.items = [item];
      (component as any).costLibraryItems = component.library.items;

      const assemblyMember = new AssemblyMember();
      assemblyMember.unit = 'sqft';
      const assemblyMemberItem = new AssemblyMemberItem();
      assemblyMemberItem.itemId = '1';
      assemblyMember.items = [assemblyMemberItem];

      component.initializeFromAssemblyMember(assemblyMember);

      expect(component.warningMessage).toBe('');
    });
  });

  describe('ngOnChanges', () => {
    it('should update the costLibrary if it changes', () => {
      const library = { id: 'testId', name: 'Test Name', items: [{ id: 'itemId' } as Item] } as LibraryData;
      let simpleChanges = {} as SimpleChanges;
      let simpleChange = new SimpleChange(undefined, library, false);
      simpleChanges['library'] = simpleChange;

      component.ngOnChanges(simpleChanges);
      // costLibraryId was removed during the encapsulation cleanup; the library items are
      // still projected onto the (now protected) costLibraryItems collection.
      expect((component as any).costLibraryItems.length).toBe(1);
      expect((component as any).costLibraryItems[0].id).toBe('itemId');
    });

    it('should do nothing when there is no library change', () => {
      const before = (component as any).costLibraryItems;
      component.ngOnChanges({});
      expect((component as any).costLibraryItems).toBe(before);
    });

    it('should default costLibraryItems to an empty array when the library has no items', () => {
      const library = { id: 'x', name: 'n', items: undefined } as unknown as LibraryData;
      component.ngOnChanges({ library: new SimpleChange(undefined, library, false) });
      expect((component as any).costLibraryItems).toEqual([]);
    });

    it('should surface the unit mismatch warning once the library arrives after the member (initial open)', () => {
      // On initial open the assemblyMember setter runs before ngOnChanges populates costLibraryItems,
      // so the item cannot be resolved yet and no warning shows. Once the library arrives the warning
      // must be recomputed and appear.
      const assemblyMember = new AssemblyMember();
      assemblyMember.unit = 'cuyd';
      const assemblyMemberItem = new AssemblyMemberItem();
      assemblyMemberItem.itemId = '1';
      assemblyMember.items = [assemblyMemberItem];

      (component as any).costLibraryItems = [];
      component.initializeFromAssemblyMember(assemblyMember);
      expect(component.warningMessage).toBe('');

      const item = new Item();
      item.id = '1';
      item.takeoffUnit = 'ft';
      item.description = 'widget';
      const library = { id: 'x', name: 'n', items: [item] } as unknown as LibraryData;
      component.ngOnChanges({ library: new SimpleChange(undefined, library, false) });

      expect(component.warningMessage).toBe('costLibrary.createAssembly.unitTypeMisMatchErrorMessage');
    });

    it('should not warn on library arrival while units have not loaded yet', () => {
      // The recompute is guarded on units being present, so it stays quiet until units are available.
      component.units = undefined as any;

      const assemblyMember = new AssemblyMember();
      assemblyMember.unit = 'cuyd';
      const assemblyMemberItem = new AssemblyMemberItem();
      assemblyMemberItem.itemId = '1';
      assemblyMember.items = [assemblyMemberItem];
      component.initializeFromAssemblyMember(assemblyMember);

      const item = new Item();
      item.id = '1';
      item.takeoffUnit = 'ft';
      const library = { id: 'x', name: 'n', items: [item] } as unknown as LibraryData;
      component.ngOnChanges({ library: new SimpleChange(undefined, library, false) });

      expect(component.warningMessage).toBe('');
    });
  });

  describe('onDescriptionChange', () => {
    it('should emit fieldChanged when description changes', () => {
      component.assemblyMember.memberType = AssemblyMemberType.Item;
      component.itemDescriptionLogic = new TextInputLogic();
      component.itemDescriptionLogic.value = 'name';
      const spy = jest.spyOn(component.fieldChanged, 'emit');

      component.onDescriptionChange();
      expect(spy).toHaveBeenCalled();

      expect(component.isItemDescriptionDisabled).toBe(false);

      component.itemLogic.value = undefined;
      component.itemDescriptionLogic.value = undefined;
      expect(component.isItemDescriptionDisabled).toBe(true);
    });
  });

  describe('onFormulaDefinitionChanged', () => {
    it('should emit formula definition changes when the assembly member id matches', () => {
      const changes = new FormulaDefinitionChanges('2');

      component.assemblyMember.id = '100';
      component.assemblyMember.unit = 'acre';
      component.assemblyMember.formulaDefinition = '10 * 2';
      const assemblyMemberItem = new AssemblyMemberItem();
      assemblyMemberItem.itemId = '1';
      component.assemblyMember.items = [assemblyMemberItem];

      component.library = new LibraryData();
      component.library.items = [];

      const item = new Item();
      item.id = '1';
      item.takeoffUnit = 'ft';
      component.library.items.push(item);

      component.costLibraryItems = component.library.items;

      // diff id
      changes.id = '100';
      changes.formulaDefinition = '5 * 5';
      component.onFormulaDefinitionChanged(changes, undefined);

      changes.unit = 'cuyd';
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.onFormulaDefinitionChanged(changes, undefined);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(component.warningMessage).toBe('costLibrary.createAssembly.unitTypeMisMatchErrorMessage');

      changes.id = '2';
      component.onFormulaDefinitionChanged(changes, '1');
      expect(spy).toHaveBeenCalledTimes(2);
    });

    it('should emit unit changes when a unit is supplied', () => {
      const changes = new FormulaDefinitionChanges('2');

      component.assemblyMember.id = '2';
      component.assemblyMember.unit = 'acre';
      component.assemblyMember.formulaDefinition = '10 * 2';

      changes.unit = 'test';
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.onFormulaDefinitionChanged(changes, undefined);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'unit', value: 'test' }));
      expect(component.warningMessage).toBe('');
    });
  });

  describe('showChangeMemberBrowserPopup', () => {
    it('should show Add assembly item popup and hide', () => {
      component.changeMemberBrowserPopup = undefined;

      component.showChangeMemberBrowserPopup();
      component.closeChangeMemberBrowserPopup({ takeoffItems: [] }, false);
      expect(component.itemLogic.focused).toBeFalsy();
      expect(component.addItemFromDialog).toBeFalsy();

      component.changeMemberBrowserPopup = new BsComponentModalComponent();
      component.library = new LibraryData();
      component.showChangeMemberBrowserPopup();

      component.library.wbsHierarchies = [];
      component.library.wbsTypes = [new WbsType()];
      component.library.wbsTypes[0].id = '1';
      component.library.wbsTypes[0].code = '001';
      component.library.wbsTypes[0].name = 'new';
      let wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test 1', 2);

      component.library.wbsHierarchies.push(wbsHierarchy);
      const spy1 = jest.spyOn(component.changeMemberBrowserPopup, 'show');
      component.showChangeMemberBrowserPopup();
      expect(spy1).toHaveBeenCalled();

      // Requires ids
      const item1 = new BrowserListItem();
      item1.id = 'ei1';
      item1.code = '10:0001';
      // Hide it
      const spy2 = jest.spyOn(component.changeMemberBrowserPopup, 'hide');

      component.closeChangeMemberBrowserPopup({ takeoffItems: [item1] }, true);
      expect(spy2).toHaveBeenCalled();
      expect(component.itemLogic.focused).toBeFalsy();
    });

    it('should show the change member browser popup', () => {
      component.assemblyMember.items = [{ itemId: 'seed-id' } as AssemblyMemberItem];
      component.changeMemberBrowserPopup = new BsComponentModalComponent();
      const showSpy = jest.spyOn(component.changeMemberBrowserPopup, 'show');

      component.showChangeMemberBrowserPopup();

      expect(showSpy).toHaveBeenCalled();
      expect(component.showingChangeMemberBrowserPopup).toBe(true);
    });
  });

  describe('openAddPickListMemberBrowserPopup', () => {
    it('should show Add assembly item to picklist popup and hide', () => {
      component.changeMemberBrowserPopup = undefined;
      component.assemblyMember.items = [];

      component.openAddPickListMemberBrowserPopup();
      component.closeAddPickListMemberBrowserPopup({ takeoffItems: [] }, false);
      expect(component.itemLogic.focused).toBeFalsy();
      expect(component.addItemFromDialog).toBeFalsy();

      component.addPickListMemberPopup = new BsComponentModalComponent();
      component.library = new LibraryData();
      component.openAddPickListMemberBrowserPopup();

      component.library.wbsHierarchies = [];
      component.library.wbsTypes = [new WbsType()];
      component.library.wbsTypes[0].id = '1';
      component.library.wbsTypes[0].code = '001';
      component.library.wbsTypes[0].name = 'new';
      let wbsHierarchy = WbsHierarchy.createSimpleHierarchy('Test 1', 2);

      component.library.wbsHierarchies.push(wbsHierarchy);
      const spy1 = jest.spyOn(component.addPickListMemberPopup, 'show');
      component.openAddPickListMemberBrowserPopup();
      expect(spy1).toHaveBeenCalled();

      // Requires ids
      const item1 = new BrowserListItem();
      item1.id = 'ei1';
      item1.code = '10:0001';
      // Hide it
      const spy2 = jest.spyOn(component.addPickListMemberPopup, 'hide');

      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');

      component.closeAddPickListMemberBrowserPopup({ takeoffItems: [item1] }, true);
      expect(spy2).toHaveBeenCalled();
      expect(spyEmit).toHaveBeenCalledTimes(1);
      expect(component.itemLogic.focused).toBeFalsy();

      const spySnackbar = jest.spyOn(component, 'showSnackbar');
      // add the same item again...
      component.closeAddPickListMemberBrowserPopup({ takeoffItems: [item1] }, true);

      // ...and get a snackbar warning...
      expect(spySnackbar).toHaveBeenCalledWith(
        'costLibrary.createAssembly.noDuplicatePickListItems',
        SnackbarEntryMessageType.Warning
      );

      // ...instead of emitting change again
      expect(spyEmit).toHaveBeenCalledTimes(1);
    });

    it('should show the add pick list member popup', () => {
      const item = new AssemblyMemberItem();
      item.itemId = 'last-id';
      component.assemblyMember.items = [item];
      component.addPickListMemberPopup = new BsComponentModalComponent();
      const showSpy = jest.spyOn(component.addPickListMemberPopup, 'show');

      component.openAddPickListMemberBrowserPopup();

      expect(showSpy).toHaveBeenCalled();
      expect(component.showingAddPickListBrowserPopup).toBe(true);
    });

    it('should do nothing when there is no popup', () => {
      component.addPickListMemberPopup = undefined as any;
      component.assemblyMember.items = [];
      expect(() => component.openAddPickListMemberBrowserPopup()).not.toThrow();
      expect(component.showingAddPickListBrowserPopup).toBeFalsy();
    });
  });

  describe('itemDescriptionLabel', () => {
    it('should return the correct description text', () => {
      component.assemblyMember.memberType = AssemblyMemberType.Item;
      component.initFromMemberType(component.assemblyMember.memberType);
      expect(component.itemDescriptionLabelText).toBe('costLibrary.createAssembly.member.itemDescriptionLabel');

      component.assemblyMember.memberType = AssemblyMemberType.PickItem;
      component.initFromMemberType(component.assemblyMember.memberType);
      expect(component.itemDescriptionLabelText).toBe('costLibrary.createAssembly.member.pickItemDescriptionLabel');

      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.initFromMemberType(component.assemblyMember.memberType);
      expect(component.itemDescriptionLabelText).toBe('costLibrary.createAssembly.member.pickListDescriptionLabel');

      component.assemblyMember.memberType = AssemblyMemberType.Lookup;
      component.initFromMemberType(component.assemblyMember.memberType);
      expect(component.itemDescriptionLabelText).toBe('costLibrary.createAssembly.member.lookupDescriptionLabel');
    });
  });

  describe('itemDescriptionPlaceholder', () => {
    it('should return the correct placeholder text', () => {
      component.assemblyMember.memberType = AssemblyMemberType.Item;
      component.initFromMemberType(component.assemblyMember.memberType);
      expect(component.itemDescriptionPlaceholder).toBe('costLibrary.createAssembly.member.itemDescriptionPlaceholder');

      component.assemblyMember.memberType = AssemblyMemberType.PickItem;
      component.initFromMemberType(component.assemblyMember.memberType);
      expect(component.itemDescriptionPlaceholder).toBe(
        'costLibrary.createAssembly.member.pickItemDescriptionPlaceholder'
      );

      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.initFromMemberType(component.assemblyMember.memberType);
      expect(component.itemDescriptionPlaceholder).toBe(
        'costLibrary.createAssembly.member.pickListDescriptionPlaceholder'
      );

      component.assemblyMember.memberType = AssemblyMemberType.Lookup;
      component.initFromMemberType(component.assemblyMember.memberType);
      expect(component.itemDescriptionPlaceholder).toBe(
        'costLibrary.createAssembly.member.lookupDescriptionPlaceholder'
      );
    });
  });

  describe('onMemberTypeChanged', () => {
    it('should not change when bad data ', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      component.assemblyMember.memberType = AssemblyMemberType.Item;

      component.onMemberTypeChanged('A');
      expect(spyEmit).toHaveBeenCalledTimes(0);
    });

    it('should not do anything when change to same', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      component.assemblyMember.memberType = AssemblyMemberType.Item;

      component.onMemberTypeChanged(AssemblyMemberType.Item.toString());
      expect(spyEmit).toHaveBeenCalledTimes(0);
    });

    it('should change to Item', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      component.assemblyMember.memberType = AssemblyMemberType.PickItem;

      component.onMemberTypeChanged(AssemblyMemberType.Item.toString());
      expect(spyEmit).toHaveBeenCalled();
      expect(AssemblyMemberType.Item).toBe(component.assemblyMember.memberType);
    });

    it('should change to PickItem', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      component.assemblyMember.memberType = AssemblyMemberType.Item;

      component.onMemberTypeChanged(AssemblyMemberType.PickItem.toString());
      expect(spyEmit).toHaveBeenCalled();
      expect(AssemblyMemberType.PickItem).toBe(component.assemblyMember.memberType);
    });

    it('should change to PickList', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      component.assemblyMember.memberType = AssemblyMemberType.Item;

      component.onMemberTypeChanged(AssemblyMemberType.PickList.toString());
      expect(spyEmit).toHaveBeenCalled();
      expect(AssemblyMemberType.PickList).toBe(component.assemblyMember.memberType);
    });

    it('should change from PickList to PickItem and keep the first from the list', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      component.assemblyMember.memberType = AssemblyMemberType.PickList;

      component.assemblyMember.items = [new AssemblyMemberItem(), new AssemblyMemberItem()];
      component.onMemberTypeChanged(AssemblyMemberType.PickItem.toString());
      expect(spyEmit).toHaveBeenCalled();
      expect(AssemblyMemberType.PickItem).toBe(component.assemblyMember.memberType);
      expect(component.assemblyMember.items.length).toBe(1);
    });

    it('should sync the member display fields from the first item when changing from PickList to PickItem', () => {
      component.assemblyMember.memberType = AssemblyMemberType.PickList;

      const firstItem = new AssemblyMemberItem();
      firstItem.costLibraryItemCode = 'CODE1';
      firstItem.costLibraryItemDescription = 'first description';
      component.assemblyMember.items = [firstItem, new AssemblyMemberItem()];

      component.onMemberTypeChanged(AssemblyMemberType.Item.toString());

      expect(component.assemblyMember.costLibraryItemCode).toBe('CODE1');
      expect(component.assemblyMember.costLibraryItemDescription).toBe('first description');
    });

    it('should clear the member display fields when changing from PickList with no items', () => {
      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.assemblyMember.costLibraryItemCode = 'STALE';
      component.assemblyMember.costLibraryItemDescription = 'stale description';
      component.assemblyMember.items = [];

      component.onMemberTypeChanged(AssemblyMemberType.Item.toString());

      expect(component.assemblyMember.costLibraryItemCode).toBe('');
      expect(component.assemblyMember.costLibraryItemDescription).toBe('');
    });

    it('should change from PickList to Lookup and not keep anything from the list', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      component.assemblyMember.memberType = AssemblyMemberType.PickList;

      component.assemblyMember.items = [new AssemblyMemberItem(), new AssemblyMemberItem()];
      component.onMemberTypeChanged(AssemblyMemberType.Lookup.toString());
      expect(spyEmit).toHaveBeenCalled();
      expect(AssemblyMemberType.Lookup).toBe(component.assemblyMember.memberType);
      expect(component.assemblyMember.items.length).toBe(0);
    });

    it('should change from Item to Lookup', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      component.assemblyMember.memberType = AssemblyMemberType.Item;

      component.onMemberTypeChanged(AssemblyMemberType.Lookup.toString());
      expect(spyEmit).toHaveBeenCalled();
      expect(AssemblyMemberType.Lookup).toBe(component.assemblyMember.memberType);
    });

    it('should fail to change from Lookup if there are spec variables selected', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      component.assemblyMember.memberType = AssemblyMemberType.Lookup;

      component.assemblyMember.lookupVariables = ['A', 'B'];
      component.onMemberTypeChanged(AssemblyMemberType.PickList.toString());
      expect(spyEmit).toHaveBeenCalledTimes(0); // no change
      expect(AssemblyMemberType.Lookup).toBe(component.assemblyMember.memberType);
    });
  });

  describe('onClearMemberItem', () => {
    it('should clear the data', () => {
      component.itemLogic.value = '1';
      component.itemDescriptionLogic.value = '1';
      component.onClearMemberItem();

      expect(component.itemLogic.value).toBe('');
      expect(component.itemDescriptionLogic.value).toBe('');
    });
  });

  describe('onPickListRowMoreMenu', () => {
    it('should do nothing if not delete', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      const spyUpdateUnitTypeError = jest.spyOn(component, 'setupMemberItemsUnitErrorText');
      const row = new AssemblyMemberItem();
      component.assemblyMember.items = [row];

      component.onPickListRowMoreMenu({ row: undefined, menuItem: MoreKeys.Duplicate });
      expect(spyEmit).toHaveBeenCalledTimes(0);
      expect(spyUpdateUnitTypeError).toHaveBeenCalledTimes(0);
    });

    it('should emit if delete', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      const spyUpdateUnitTypeError = jest.spyOn(component, 'setupMemberItemsUnitErrorText');
      const row = new AssemblyMemberItem();
      component.assemblyMember.items = [row];

      component.onPickListRowMoreMenu({ row: row, menuItem: MoreKeys.Delete });
      expect(spyEmit).toHaveBeenCalled();
      expect(spyUpdateUnitTypeError).toHaveBeenCalled();
      expect(component.assemblyMember.items.length).toBe(0);
    });

    it('should set the unit from the first remaining item after a delete', () => {
      const item1 = new AssemblyMemberItem();
      item1.costLibraryItemUnit = 'ft';
      const item2 = new AssemblyMemberItem();
      item2.costLibraryItemUnit = 'm';
      component.assemblyMember.items = [item1, item2];

      component.onPickListRowMoreMenu({ row: item1, menuItem: MoreKeys.Delete });

      expect(component.assemblyMember.items.length).toBe(1);
      expect(component.assemblyMember.unit).toBe('m');
    });
  });

  describe('onPickListRowOrderChange', () => {
    it('should do nothing if not delete', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      const row = new AssemblyMemberItem();
      component.assemblyMember.items = [row];

      component.onPickListRowOrderChange();
      expect(spyEmit).toHaveBeenCalled();
    });

    it('should clear the unit when there are no items', () => {
      component.assemblyMember.items = [];
      component.onPickListRowOrderChange();
      expect(component.assemblyMember.unit).toBe('');
    });
  });

  describe('onAssemblyMemberSpecTableChanged', () => {
    it('should do nothing if not delete', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, 'emit');
      const spySetup = jest.spyOn(component, 'setupMemberItemsUnitErrorText');
      const row = new AssemblyMemberItem();
      component.assemblyMember.items = [row];

      component.onAssemblyMemberSpecTableChanged();
      expect(spyEmit).toHaveBeenCalled();
      expect(spySetup).toHaveBeenCalled();
    });

    it('should emit memberUpdate with the component id when onAssemblyMemberSpecTableChanged is called', () => {
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.memberType = AssemblyMemberType.Lookup;
      component.assemblyMember.id = 'spec-member-1';
      const spy = jest.spyOn(component.memberUpdate, 'emit');
      component.onAssemblyMemberSpecTableChanged();
      expect(spy).toHaveBeenCalledWith(component.assemblyMember);
    });
  });

  describe('setupMemberItemsUnitErrorText', () => {
    it('should clear the text if units match', () => {
      jest.spyOn(component, 'memberItemsHaveDifferentUnitType').mockReturnValue(false);
      component.setupMemberItemsUnitErrorText();
      expect(component.memberItemsUnitErrorText).toBeFalsy();
    });

    it('should set the text if units do not match', () => {
      jest.spyOn(component, 'memberItemsHaveDifferentUnitType').mockReturnValue(true);
      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.initFromMemberType(component.assemblyMember.memberType);
      component.setupMemberItemsUnitErrorText();
      expect(component.memberItemsUnitErrorText).toBe(
        'costLibrary.createAssembly.member.pickListItemsHaveDifferentUnitType'
      );
    });

    it('should set the text if units do not match', () => {
      jest.spyOn(component, 'memberItemsHaveDifferentUnitType').mockReturnValue(true);
      component.assemblyMember.memberType = AssemblyMemberType.Lookup;
      component.initFromMemberType(component.assemblyMember.memberType);
      component.setupMemberItemsUnitErrorText();
      expect(component.memberItemsUnitErrorText).toBe(
        'costLibrary.createAssembly.member.lookupItemsHaveDifferentUnitType'
      );
    });

    it('should set memberItemsUnitErrorText to empty when member items have the same unit type', () => {
      component.units = [UnitWithCode.createBasic('ft', 'feet', 'Length', '')];
      const item1 = new AssemblyMemberItem();
      item1.costLibraryItemUnit = 'ft';
      const item2 = new AssemblyMemberItem();
      item2.costLibraryItemUnit = 'ft';
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.initFromMemberType(component.assemblyMember.memberType);
      component.assemblyMember.items = [item1, item2];

      component.setupMemberItemsUnitErrorText();
      expect(component.memberItemsUnitErrorText).toBe('');
    });

    it('should set memberItemsUnitErrorText to error message when member items have different unit types', () => {
      component.units = [
        UnitWithCode.createBasic('ft', 'feet', 'Length', ''),
        UnitWithCode.createBasic('sqft', 'squarefeet', 'Area', ''),
      ];
      const item1 = new AssemblyMemberItem();
      item1.costLibraryItemUnit = 'ft';
      const item2 = new AssemblyMemberItem();
      item2.costLibraryItemUnit = 'sqft';
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.initFromMemberType(component.assemblyMember.memberType);
      component.assemblyMember.items = [item1, item2];

      component.setupMemberItemsUnitErrorText();
      expect(component.memberItemsUnitErrorText).not.toBe('');
    });
  });

  describe('membersHaveDifferentUnitType', () => {
    const item1 = new AssemblyMemberItem();
    const item2 = new AssemblyMemberItem();

    beforeEach(() => {
      component.units = [
        UnitWithCode.createBasic('ft', 'feet', 'Length', ''),
        UnitWithCode.createBasic('m', 'feet', 'Length', ''),
        UnitWithCode.createBasic('sqft', 'squarefeet', 'Area', ''),
      ];
    });

    it('if less than 2, must be false', () => {
      expect(component.memberItemsHaveDifferentUnitType([item1])).toBe(false);
    });

    it('if same unit, return false', () => {
      item1.costLibraryItemUnit = 'ft';
      item2.costLibraryItemUnit = 'm';

      expect(component.memberItemsHaveDifferentUnitType([item1, item2])).toBe(false);
    });

    it('if diff unit, return true', () => {
      item1.costLibraryItemUnit = 'ft';
      item2.costLibraryItemUnit = 'sqft';

      expect(component.memberItemsHaveDifferentUnitType([item1, item2])).toBe(true);
    });
  });

  describe('getPickListMemberDragDropInfo', () => {
    it('should return isRowToDrag true for any row when getPickListMemberDragDropInfo is called', () => {
      const item = new AssemblyMemberItem();
      const result = component.getPickListMemberDragDropInfo(item);
      expect(result.isRowToDrag).toBe(true);
    });

    it('pickListGetRowInfo.getDragDropInfo should delegate to getPickListMemberDragDropInfo', () => {
      expect(component.pickListGetRowInfo.getDragDropInfo(new AssemblyMemberItem())).toEqual({ isRowToDrag: true });
    });
  });

  describe('set_variables', () => {
    it('should coerce a null input to an empty array', () => {
      component.set_variables = undefined as any;
      expect(component.variables).toEqual([]);
    });
  });

  describe('ngOnInit', () => {
    it('should populate units and refresh the unit error text', () => {
      component['unitRepository'].getRepositoryByKey = jest.fn().mockReturnValue({} as any);
      const setupSpy = jest.spyOn(component, 'setupMemberItemsUnitErrorText');

      component.ngOnInit();

      expect(component.units).toBe(unitsFromUnitRepository);
      expect(setupSpy).toHaveBeenCalled();
    });

    it('should surface the unit mismatch warning once units load after the member (initial open)', () => {
      // Member and cost-library items are already resolvable, but units load asynchronously in ngOnInit;
      // the warning cannot be computed until they arrive, then must appear.
      component['unitRepository'].getRepositoryByKey = jest.fn().mockReturnValue({} as any);

      const item = new Item();
      item.id = '1';
      item.takeoffUnit = 'ft';
      item.description = 'widget';
      (component as any).costLibraryItems = [item];

      const assemblyMember = new AssemblyMember();
      assemblyMember.unit = 'cuyd';
      const assemblyMemberItem = new AssemblyMemberItem();
      assemblyMemberItem.itemId = '1';
      assemblyMember.items = [assemblyMemberItem];

      component.units = undefined as any;
      component.initializeFromAssemblyMember(assemblyMember);
      expect(component.warningMessage).toBe('');

      component.ngOnInit();

      expect(component.warningMessage).toBe('costLibrary.createAssembly.unitTypeMisMatchErrorMessage');
    });
  });

  describe('ngAfterViewChecked', () => {
    it('should fall back to a default panel height when the container is missing', () => {
      component.memberPanelContainer = undefined as any;
      expect(() => component.ngAfterViewChecked()).not.toThrow();
      expect((component as any).memberPanelHeight()).toBe(100);
    });
  });

  describe('getFormulaForCalculator', () => {
    it('should return a bare formula when there is no assembly member', () => {
      component.assemblyMember = undefined as any;
      const formula = component.getFormulaForCalculator();
      // the `if (this.assemblyMember)` block is skipped, so no member id is copied onto the formula
      expect(formula.id).toBeFalsy();
    });

    it('should default variables to an empty array when variables is unset', () => {
      component.assemblyMember = new AssemblyMember();
      component.variables = undefined as any;
      const formula = component.getFormulaForCalculator();
      expect(formula.variables).toEqual([]);
    });
  });

  describe('closeChangeMemberBrowserPopup', () => {
    it('should skip the formula change for an assembly takeoff item', () => {
      component.changeMemberBrowserPopup = new BsComponentModalComponent();
      const item = new BrowserListItem();
      item.id = 'asm';
      item.isAssembly = true;
      item.description = undefined as any; // exercises the `description ?? ""` fallback
      const itemSetSpy = jest.spyOn(component.itemSet, 'emit');
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');

      component.closeChangeMemberBrowserPopup({ takeoffItems: [item] }, true);

      expect(itemSetSpy).toHaveBeenCalledWith(item);
      expect(fieldChangedSpy).not.toHaveBeenCalled();
    });

    it('should default the unit to empty for a non-assembly item with no unit', () => {
      component.changeMemberBrowserPopup = new BsComponentModalComponent();
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.id = 'm1';
      const item = new BrowserListItem();
      item.id = 'plain';
      item.isAssembly = false;
      jest.spyOn(item, 'unit', 'get').mockReturnValue(undefined as any); // exercises the `unit ?? ""` fallback
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');

      component.closeChangeMemberBrowserPopup({ takeoffItems: [item] }, true);

      expect(component.addItemFromDialog).toBe(true);
      expect(fieldChangedSpy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'unit', value: '' }));
    });
  });

  describe('closeAddPickListMemberBrowserPopup', () => {
    it('should do nothing when there is no popup', () => {
      component.addPickListMemberPopup = undefined as any;
      expect(() => component.closeAddPickListMemberBrowserPopup({ takeoffItems: [] }, false)).not.toThrow();
    });
  });

  describe('initFromMemberType', () => {
    it('should set an empty selected id when the member type is undefined', () => {
      component.initFromMemberType(undefined as any);
      expect(component.selectedMemberTypeId).toBe('');
    });
  });

  describe('toolTipItem', () => {
    it('should return the item value when present', () => {
      component.itemLogic.value = 'item value';
      expect(component.toolTipItem).toBe('item value');
    });
  });

  describe('showSnackbar', () => {
    it('should default the message type to Success', () => {
      const spy = jest.spyOn(component['snackbarService'], 'show');
      component.showSnackbar('hi');
      expect(spy).toHaveBeenCalledWith(
        'twineworkspace-edit-member',
        SnackbarEntryMessageType.Success,
        'hi',
        expect.anything()
      );
    });
  });

  describe('doFormulaValidate', () => {
    it('should map errors and check item unit mismatch when validation reports an error', () => {
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.id = '5';
      const clItem = new Item();
      clItem.id = 'itemX';
      clItem.takeoffUnit = 'ft';
      component.costLibraryItems = [clItem];
      component.units = unitsFromUnitRepository;

      const result = new CompiledFormulaResult();
      result.variablesReferenced = [];
      result.errors = [{} as any];
      jest.spyOn(component['formulaEngineManager'], 'validateFormula').mockReturnValue(of(result));
      jest.spyOn(FormulaEngineManager, 'errorMessagesToString').mockReturnValue('err');
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');

      const changes = new FormulaDefinitionChanges('5');
      changes.formulaDefinition = '1+1';
      changes.unit = 'sqft';
      component.onFormulaDefinitionChanged(changes, 'itemX');

      expect(fieldChangedSpy).toHaveBeenCalled();
    });

    it('should null out metadata when no variables are used and there is no error', () => {
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.id = '5';

      const result = new CompiledFormulaResult();
      result.variablesReferenced = [];
      result.errors = [];
      jest.spyOn(component['formulaEngineManager'], 'validateFormula').mockReturnValue(of(result));
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');

      const changes = new FormulaDefinitionChanges('5');
      changes.formulaDefinition = '1+1';
      component.onFormulaDefinitionChanged(changes, undefined);

      expect(fieldChangedSpy).toHaveBeenCalled();
    });
  });
});
