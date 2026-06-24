import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection, SimpleChange, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AssemblyMember, AssemblyMemberItem, AssemblyMemberType, BrowserListItem, Item, LibraryData } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { CompiledFormulaResult } from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { UnitDto, UnitOfMeasureAndMetadata, UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { WbsHierarchy, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { AutoCompleteComponent, BsComponentModalComponent, InputLabelComponent, MoreKeys, SnackbarEntryMessageType, TabComponent, TabsComponent, TextInputComponent } from '@hcworkspace/ecui/ui-common';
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
  const unitsFromUnitRepository = units.uom.map(dto => new UnitWithCode(dto.code, undefined));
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
      }
    },
    deleteAssemblyMemberById: <any>{
      deleteAssembly(assembly: any) {
        return;
      }
    }
  };


  beforeEach(async() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,

      get flagsLoaded$() {
        return of(true)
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
          }
        }),
        TranslocoLocaleModule, FormsModule
      ],
      providers: [
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        //{ provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
        { provide: FormulaEngineManager, useFactory: () => formulaEngineManagerStub },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA]
    });

    // EditAssemblyMemberComponent is standalone and imports its child components
    // directly. Swap the heavy children for mocks so this spec stays focused on the
    // member component (matching the previous behaviour where these were unknown
    // elements ignored via NO_ERRORS_SCHEMA).
    TestBed.overrideComponent(EditAssemblyMemberComponent, {
      remove: { imports: [AssembliesFormulaCalculatorComponent, EditFormulaDefinitionComponent, ItemLookupTableComponent] },
      add: { imports: [MockComponent(AssembliesFormulaCalculatorComponent), MockComponent(EditFormulaDefinitionComponent), MockComponent(ItemLookupTableComponent)] },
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
  });

  describe('ngOnChanges', () => {
    it('should update the costLibrary if it changes', () => {
      const library = {id: 'testId', name: 'Test Name', items: [ { id: 'itemId' } as Item ] } as LibraryData;
      let simpleChanges = {} as SimpleChanges;
      let simpleChange = new SimpleChange(undefined, library, false);
      simpleChanges['library'] = simpleChange;

      component.ngOnChanges(simpleChanges);
      // costLibraryId was removed during the encapsulation cleanup; the library items are
      // still projected onto the (now protected) costLibraryItems collection.
      expect((component as any).costLibraryItems.length).toBe(1);
      expect((component as any).costLibraryItems[0].id).toBe('itemId');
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

      expect(component.isItemDescriptionDisabled).toBe(false)

      component.itemLogic.value = undefined;
      component.itemDescriptionLogic.value = undefined;
      expect(component.isItemDescriptionDisabled).toBe(true);
    });
  });

  describe('onFormulaDefinitionChanged', () => {
    it('should emit formula definition changes when the assembly member id matches', () => {
      const changes = new FormulaDefinitionChanges('2');

      component.assemblyMember.id = '100';
      component.assemblyMember.unit = 'acre'
      component.assemblyMember.formulaDefinition = "10 * 2";
      const assemblyMemberItem = new AssemblyMemberItem();
      assemblyMemberItem.itemId = "1";
      component.assemblyMember.items = [assemblyMemberItem];

      component.library = new LibraryData();
      component.library.items = [];

      const item = new Item();
      item.id = "1";
      item.takeoffUnit = "ft";
      component.library.items.push(item);

      component.costLibraryItems = component.library.items;

      // diff id
      changes.id = "100";
      changes.formulaDefinition = "5 * 5";
      component.onFormulaDefinitionChanged(changes, undefined);

      changes.unit = "cuyd";
      const spy = jest.spyOn(component.fieldChanged,'emit');
      component.onFormulaDefinitionChanged(changes, undefined);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(component.warningMessage).toBe("costLibrary.createAssembly.unitTypeMisMatchErrorMessage");

      changes.id = "2";
      component.onFormulaDefinitionChanged(changes, "1");
      expect(spy).toHaveBeenCalledTimes(2);
    });

    it('should emit unit changes when a unit is supplied', () => {
      const changes = new FormulaDefinitionChanges('2');

      component.assemblyMember.id = '2';
      component.assemblyMember.unit = 'acre'
      component.assemblyMember.formulaDefinition = "10 * 2";

      changes.unit = "test";
      const spy = jest.spyOn(component.fieldChanged,'emit');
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
      component.closeChangeMemberBrowserPopup({takeoffItems: []}, false);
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
      let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("Test 1", 2);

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

      component.closeChangeMemberBrowserPopup({takeoffItems: [item1]}, true);
      expect(spy2).toHaveBeenCalled();
      expect(component.itemLogic.focused).toBeFalsy();
    });
  });

  describe('openAddPickListMemberBrowserPopup', () => {
    it('should show Add assembly item to picklist popup and hide', () => {
      component.changeMemberBrowserPopup = undefined;
      component.assemblyMember.items = [];

      component.openAddPickListMemberBrowserPopup();
      component.closeAddPickListMemberBrowserPopup({takeoffItems: []}, false);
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
      let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("Test 1", 2);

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

      component.closeAddPickListMemberBrowserPopup({takeoffItems: [item1]}, true);
      expect(spy2).toHaveBeenCalled();
      expect(spyEmit).toHaveBeenCalledTimes(1);      
      expect(component.itemLogic.focused).toBeFalsy();

      const spySnackbar = jest.spyOn(component, 'showSnackbar');
      // add the same item again...
      component.closeAddPickListMemberBrowserPopup({takeoffItems: [item1]}, true);

      // ...and get a snackbar warning...
      expect(spySnackbar).toHaveBeenCalledWith("costLibrary.createAssembly.noDuplicatePickListItems", SnackbarEntryMessageType.Warning);

      // ...instead of emitting change again
      expect(spyEmit).toHaveBeenCalledTimes(1);      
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
      expect(component.itemDescriptionPlaceholder).toBe('costLibrary.createAssembly.member.pickItemDescriptionPlaceholder');

      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.initFromMemberType(component.assemblyMember.memberType);
      expect(component.itemDescriptionPlaceholder).toBe('costLibrary.createAssembly.member.pickListDescriptionPlaceholder');

      component.assemblyMember.memberType = AssemblyMemberType.Lookup;
      component.initFromMemberType(component.assemblyMember.memberType);
      expect(component.itemDescriptionPlaceholder).toBe('costLibrary.createAssembly.member.lookupDescriptionPlaceholder');
    });
  });

  describe('onMemberTypeChanged', () => {
    it('should not change when bad data ', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      component.assemblyMember.memberType = AssemblyMemberType.Item;

      component.onMemberTypeChanged("A");
      expect(spyEmit).toHaveBeenCalledTimes(0);      
    });

    it('should not do anything when change to same', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      component.assemblyMember.memberType = AssemblyMemberType.Item;        

      component.onMemberTypeChanged((AssemblyMemberType.Item).toString());
      expect(spyEmit).toHaveBeenCalledTimes(0);
    });

    it('should change to Item', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      component.assemblyMember.memberType = AssemblyMemberType.PickItem;     

      component.onMemberTypeChanged((AssemblyMemberType.Item).toString());
      expect(spyEmit).toHaveBeenCalled();  
      expect(AssemblyMemberType.Item).toBe(component.assemblyMember.memberType);  
    });

    it('should change to PickItem', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      component.assemblyMember.memberType = AssemblyMemberType.Item;     

      component.onMemberTypeChanged((AssemblyMemberType.PickItem).toString());
      expect(spyEmit).toHaveBeenCalled();  
      expect(AssemblyMemberType.PickItem).toBe(component.assemblyMember.memberType);  
    });

    it('should change to PickList', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      component.assemblyMember.memberType = AssemblyMemberType.Item;

      component.onMemberTypeChanged((AssemblyMemberType.PickList).toString());
      expect(spyEmit).toHaveBeenCalled();  
      expect(AssemblyMemberType.PickList).toBe(component.assemblyMember.memberType);  
    });

    it('should change from PickList to PickItem and keep the first from the list', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      component.assemblyMember.memberType = AssemblyMemberType.PickList;

      component.assemblyMember.items = [ new AssemblyMemberItem(), new AssemblyMemberItem() ];
      component.onMemberTypeChanged((AssemblyMemberType.PickItem).toString());
      expect(spyEmit).toHaveBeenCalled();
      expect(AssemblyMemberType.PickItem).toBe(component.assemblyMember.memberType);
      expect(component.assemblyMember.items.length).toBe(1);
    });

    it('should sync the member display fields from the first item when changing from PickList to PickItem', () => {
      component.assemblyMember.memberType = AssemblyMemberType.PickList;

      const firstItem = new AssemblyMemberItem();
      firstItem.costLibraryItemCode = "CODE1";
      firstItem.costLibraryItemDescription = "first description";
      component.assemblyMember.items = [firstItem, new AssemblyMemberItem()];

      component.onMemberTypeChanged((AssemblyMemberType.Item).toString());

      expect(component.assemblyMember.costLibraryItemCode).toBe("CODE1");
      expect(component.assemblyMember.costLibraryItemDescription).toBe("first description");
    });

    it('should clear the member display fields when changing from PickList with no items', () => {
      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.assemblyMember.costLibraryItemCode = "STALE";
      component.assemblyMember.costLibraryItemDescription = "stale description";
      component.assemblyMember.items = [];

      component.onMemberTypeChanged((AssemblyMemberType.Item).toString());

      expect(component.assemblyMember.costLibraryItemCode).toBe("");
      expect(component.assemblyMember.costLibraryItemDescription).toBe("");
    });

    it('should change from PickList to Lookup and not keep anything from the list', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      component.assemblyMember.memberType = AssemblyMemberType.PickList;      

      component.assemblyMember.items = [ new AssemblyMemberItem(), new AssemblyMemberItem() ];
      component.onMemberTypeChanged((AssemblyMemberType.Lookup).toString());
      expect(spyEmit).toHaveBeenCalled();  
      expect(AssemblyMemberType.Lookup).toBe(component.assemblyMember.memberType);
      expect(component.assemblyMember.items.length).toBe(0);     
    });

    it('should change from Item to Lookup', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      component.assemblyMember.memberType = AssemblyMemberType.Item;

      component.onMemberTypeChanged((AssemblyMemberType.Lookup).toString());
      expect(spyEmit).toHaveBeenCalled();  
      expect(AssemblyMemberType.Lookup).toBe(component.assemblyMember.memberType);  
    });

    it('should fail to change from Lookup if there are spec variables selected', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      component.assemblyMember.memberType = AssemblyMemberType.Lookup;

      component.assemblyMember.lookupVariables = ["A", "B"];
      component.onMemberTypeChanged((AssemblyMemberType.PickList).toString());
      expect(spyEmit).toHaveBeenCalledTimes(0); // no change  
      expect(AssemblyMemberType.Lookup).toBe(component.assemblyMember.memberType);  
    });
  });

  describe('onClearMemberItem', () => {
    it('should clear the data', () => {
      component.itemLogic.value = "1";
      component.itemDescriptionLogic.value = "1";
      component.onClearMemberItem();

      expect(component.itemLogic.value).toBe("");
      expect(component.itemDescriptionLogic.value).toBe("");
    });
  });  

  describe('onPickListRowMoreMenu', () => {
    it('should do nothing if not delete', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      const spyUpdateUnitTypeError = jest.spyOn(component, "setupMemberItemsUnitErrorText");
      const row = new AssemblyMemberItem();
      component.assemblyMember.items = [row];

      component.onPickListRowMoreMenu({ row: undefined, menuItem: MoreKeys.Duplicate });
      expect(spyEmit).toHaveBeenCalledTimes(0);
      expect(spyUpdateUnitTypeError).toHaveBeenCalledTimes(0);      
    });

    it('should emit if delete', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      const spyUpdateUnitTypeError = jest.spyOn(component, "setupMemberItemsUnitErrorText");
      const row = new AssemblyMemberItem();
      component.assemblyMember.items = [row];

      component.onPickListRowMoreMenu({ row: row, menuItem: MoreKeys.Delete });
      expect(spyEmit).toHaveBeenCalled();
      expect(spyUpdateUnitTypeError).toHaveBeenCalled();
      expect(component.assemblyMember.items.length).toBe(0);
    });  
  });  

  describe('onPickListRowOrderChange', () => {
    it('should do nothing if not delete', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      const row = new AssemblyMemberItem();
      component.assemblyMember.items = [row];

      component.onPickListRowOrderChange();
      expect(spyEmit).toHaveBeenCalled();
    });
  });

  describe('onAssemblyMemberSpecTableChanged', () => {
    it('should do nothing if not delete', () => {
      const spyEmit = jest.spyOn(component.memberUpdate, "emit");
      const spySetup = jest.spyOn(component, "setupMemberItemsUnitErrorText");
      const row = new AssemblyMemberItem();
      component.assemblyMember.items = [row];

      component.onAssemblyMemberSpecTableChanged();
      expect(spyEmit).toHaveBeenCalled();
      expect(spySetup).toHaveBeenCalled();
    });
  });


  describe('setupMemberItemsUnitErrorText', () => {
    it('should clear the text if units match', () => {
      jest.spyOn(component, "memberItemsHaveDifferentUnitType").mockReturnValue(false);
      component.setupMemberItemsUnitErrorText();
      expect(component.memberItemsUnitErrorText).toBeFalsy();
    });

    it('should set the text if units do not match', () => {
      jest.spyOn(component, "memberItemsHaveDifferentUnitType").mockReturnValue(true);
      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.initFromMemberType(component.assemblyMember.memberType);
      component.setupMemberItemsUnitErrorText();
      expect(component.memberItemsUnitErrorText).toBe('costLibrary.createAssembly.member.pickListItemsHaveDifferentUnitType');
    });

    it('should set the text if units do not match', () => {
      jest.spyOn(component, "memberItemsHaveDifferentUnitType").mockReturnValue(true);
      component.assemblyMember.memberType = AssemblyMemberType.Lookup;
      component.initFromMemberType(component.assemblyMember.memberType);
      component.setupMemberItemsUnitErrorText();
      expect(component.memberItemsUnitErrorText).toBe('costLibrary.createAssembly.member.lookupItemsHaveDifferentUnitType');
    });    
  });

  describe('membersHaveDifferentUnitType', () => {
    const item1 = new AssemblyMemberItem();
    const item2 = new AssemblyMemberItem();

    beforeEach(() => {
      component.units = [UnitWithCode.createBasic("ft", "feet", "Length", ""), UnitWithCode.createBasic("m", "feet", "Length", ""), UnitWithCode.createBasic("sqft", "squarefeet", "Area", "")]
    });

    it('if less than 2, must be false', () => {
      expect(component.memberItemsHaveDifferentUnitType([item1])).toBe(false);
    });

    it('if same unit, return false', () => {
      item1.costLibraryItemUnit = "ft";
      item2.costLibraryItemUnit = "m";

      expect(component.memberItemsHaveDifferentUnitType([item1, item2])).toBe(false);
    });

    it('if diff unit, return true', () => {
      item1.costLibraryItemUnit = "ft";
      item2.costLibraryItemUnit = "sqft";

      expect(component.memberItemsHaveDifferentUnitType([item1, item2])).toBe(true);
    });
  });

  describe('onAssemblyMemberSpecTableChanged', () => {
    it('should emit memberUpdate with the component id when onAssemblyMemberSpecTableChanged is called', () => {
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.memberType = AssemblyMemberType.Lookup;
      component.assemblyMember.id = 'spec-member-1';
      const spy = jest.spyOn(component.memberUpdate, 'emit');
      component.onAssemblyMemberSpecTableChanged();
      expect(spy).toHaveBeenCalledWith(component.assemblyMember);
    });
  });

  describe('getPickListMemberDragDropInfo', () => {
    it('should return isRowToDrag true for any row when getPickListMemberDragDropInfo is called', () => {
      const item = new AssemblyMemberItem();
      const result = component.getPickListMemberDragDropInfo(item);
      expect(result.isRowToDrag).toBe(true);
    });
  });

  describe('setupMemberItemsUnitErrorText', () => {
    it('should set memberItemsUnitErrorText to empty when member items have the same unit type', () => {
      component.units = [UnitWithCode.createBasic("ft", "feet", "Length", "")];
      const item1 = new AssemblyMemberItem();
      item1.costLibraryItemUnit = "ft";
      const item2 = new AssemblyMemberItem();
      item2.costLibraryItemUnit = "ft";
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.initFromMemberType(component.assemblyMember.memberType);        
      component.assemblyMember.items = [item1, item2];

      component.setupMemberItemsUnitErrorText();
      expect(component.memberItemsUnitErrorText).toBe('');
    });

    it('should set memberItemsUnitErrorText to error message when member items have different unit types', () => {
      component.units = [
        UnitWithCode.createBasic("ft", "feet", "Length", ""),
        UnitWithCode.createBasic("sqft", "squarefeet", "Area", "")
      ];
      const item1 = new AssemblyMemberItem();
      item1.costLibraryItemUnit = "ft";
      const item2 = new AssemblyMemberItem();
      item2.costLibraryItemUnit = "sqft";
      component.assemblyMember = new AssemblyMember();
      component.assemblyMember.memberType = AssemblyMemberType.PickList;
      component.initFromMemberType(component.assemblyMember.memberType);      
      component.assemblyMember.items = [item1, item2];

      component.setupMemberItemsUnitErrorText();
      expect(component.memberItemsUnitErrorText).not.toBe('');
    });
  });
});
