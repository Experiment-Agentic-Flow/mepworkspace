import { GridCellType, SelectionCellRange, TitleBarService, UserAppSettingManager, ViewColumnInfo, ViewInfo, ViewRow, ViewSelection, ViewTableRowsChangedReason } from "@hcworkspace/ecui/ui-common";
import { waitForAsync, ComponentFixture, TestBed, tick, fakeAsync } from "@angular/core/testing";
import { ItemLookupTableComponent } from "./item-lookup-table.component";
import { RouterTestingModule } from "@angular/router/testing";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { Store } from "@ngrx/store";
import { of } from "rxjs";
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
import {
  SnackbarService,
  TextInputComponent,
  PrimaryButtonComponent,
  SpinnerComponent,
  BsComponentModalComponent,
  IconButtonComponent,
  KeyboardEventKey,
  CustomCheckBoxComponent,
  UiCommonModule,
} from "@hcworkspace/ecui/ui-common";
import { UtilsCommonModule } from "@hcworkspace/ecui/utils-common";
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { WjContextMenu, WjMenu } from '@mescius/wijmo.angular2.input';
import { WjFlexGrid, WjFlexGridCellTemplate, WjFlexGridColumn } from '@mescius/wijmo.angular2.grid';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';
import { FeatureFlagsApi } from "@hcworkspace/shared/feature-flags/api";
import { ContextMenu, ContextMenuCommand, SpreadsheetRowCellCommandNames, TwineSpreadsheetModule } from "@hcworkspace/ecui/shared/spreadsheet/feature";
import { StateService } from "../../../application-services/state.service";
import { ItemLookupTable } from "./item-lookup-table";
import { AssemblyMember, BrowserListItem, ItemDto } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { Variable, VariableChoice } from "@hcworkspace/ecui/shared/formulas/model";
import { ItemLookupTableRow } from "./item-lookup-table-row";
import { DataEntryMode, DataType } from "@hcworkspace/ecui/utils-common-model";

describe(ItemLookupTableComponent.name, () => {
  let component: ItemLookupTableComponent;
  let fixture: ComponentFixture<ItemLookupTableComponent>;
  const variable1 = new Variable("id1", "twoChoices", "ft", [{ code: 11, name: "one 1" } as VariableChoice, { code: 12, name: "one 2"} as VariableChoice]);
  const variable2 = new Variable("id2", "threeChoices", "ft", [{ code: 21, name: "two 1"} as VariableChoice, { code: 22, name: "two 2"} as VariableChoice, {code: 23, name: "two 3"} as VariableChoice]);
  const variable3 = new Variable("id3", "zeroChoices", "ft");

  beforeEach(async() => {
    const stateServiceStub = <any>{
      get userSettings$() {
        return of({ value: { } });
      },
      saveUserSettings: (settings: any) => {},
      updateUserSettings: (propertyPath: string, data: any) => {}
    };

    
    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {}
    };

    const navigationFacadeStub = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };

    const featureFlagsApiStub = {
      get featureFlagData$() { return of({ Twine_LaborRate: true }) },
      get flagsLoaded$() { return of(true) }
    };

    const userAppSettingManagerStub = <any>{
      getSettingByKeys(key) {
        return of();
      },
  
      setSettingByKeys(value, key) {
      },
  
      getSettings() {
        return of({})
      }
    }    
    
    await TestBed.configureTestingModule({
      imports: [

        CustomCheckBoxComponent,
        TextInputComponent, 
        FormatDatePipe,        
        IconButtonComponent, 
        SpinnerComponent, 
        PrimaryButtonComponent, 
        BsComponentModalComponent,
        UtilsCommonModule,
        UiCommonModule,
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TwineSpreadsheetModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        ItemLookupTableComponent,
      ],
      declarations: [
        WjMenu,
        WjContextMenu,
        WjFlexGrid,
        WjFlexGridColumn,
        WjFlexGridCellTemplate,
      ],
      providers: [
        { provide: Store },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },        
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
      ],
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemLookupTableComponent);
    component = fixture.componentInstance;
    component.viewState.noWaitForGrid = true;

    fixture.detectChanges();

    component.itemLookupTable = new ItemLookupTable();
    component.assemblyMember = new AssemblyMember();
    component.assemblyMember.lookupVariables = [];
    component.assemblyMember.items = [];
    component.variables = [variable1, variable2, variable3];
    component.viewInfo = new ViewInfo('', '', '', undefined, []);
    const titleBarService = TestBed.inject(TitleBarService);
    jest.spyOn(titleBarService, "selectedId$", "get").mockReturnValue(of(undefined));
    fixture.detectChanges();
  });

  describe('create', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
      expect(component.variablesLabel).toEqual("costLibrary.createAssembly.itemLookupTable.variablesLabel");
      expect(component.variablesPlaceholder).toEqual("costLibrary.createAssembly.itemLookupTable.variablesPlaceholder");
    });
  });
  
  describe('ngAfterViewChecked', () => {
    it('should ngAfterViewChecked', () => {
      const spy = jest.spyOn(component.focusHelper, "setFocusOnPendingId");
      component.ngAfterViewChecked();
      expect(spy).toHaveBeenCalled();      
    });
  });

  describe('ngOnDestroy', () => {
    it('should ngOnDestroy', () => {
      const spy = jest.spyOn(component.translationLanguageChanged, "destroy");
      component.ngOnDestroy();
      expect(spy).toHaveBeenCalled();
    });
  });
  
  
  describe('onGridCommandKeyPressed', () => {
	  it("should invoke itemLookupTableCommands.spreadSheetClipboardChanged()", () => {
      const spy = jest.spyOn(component.itemLookupTableCommands, "gridCommandKeyPressed");     
      const event = new KeyboardEvent('key');
      component.onGridCommandKeyPressed(event);
	    expect(spy).toHaveBeenCalledWith(event);
	  });
  });

  describe('onToolbarButton', () => {
	  it("should invoke itemLookupTableCommands.onToolbarButton()", () => {
      const spy = jest.spyOn(component.itemLookupTableCommands, "onToolbarButton");     
      component.onToolbarButton('copy');
	    expect(spy).toHaveBeenCalledWith('copy');
	  });
  });

  describe('onGridClipboardChanged', () => {
	  it("should invoke itemLookupTableCommands.spreadSheetClipboardChanged()", () => {
      const spy = jest.spyOn(component.itemLookupTableCommands, "spreadSheetClipboardChanged");     
      component.onGridClipboardChanged();
	    expect(spy).toHaveBeenCalled();
	  });
  });
	
  describe('onSpreadSheetSelectionChanged', () => {
	  it("should invoke itemLookupTableCommands.spreadSheetSelectionChanged()", () => {

      const spy = jest.spyOn(component.itemLookupTableCommands, "spreadSheetSelectionChanged");     
      component.onSpreadSheetSelectionChanged();
	    expect(spy).toHaveBeenCalled();

	    component.onGridClipboardChanged();
	  });
  });

   describe('onGridCellDblClicked', () => {
	  it("should fail if not an Item column cell selection", () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 1, 0, 1)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      const spy = jest.spyOn(component, "chooseItemForRow");     
      
      const event = { event: new MouseEvent('cblclick'), rowIndex: 0, columnIndex: 0 };
	    component.onGridCellDblClicked(event);

	    expect(spy).not.toHaveBeenCalled();
	  });

    it("should succeed when an Item column cell is selected", () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      const spy = jest.spyOn(component, "chooseItemForRow");     
      
      const event = { event: new MouseEvent('dblclick'), rowIndex: 0, columnIndex: 0 };
	    component.onGridCellDblClicked(event);

	    expect(spy).toHaveBeenCalled();
	  });
  });  

   describe('onGridCommandKeyPressed', () => {
	  it("should fail if not a row selection", () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      const spy = jest.spyOn(component, "chooseItemForRow");     
      
      const event = { event: new MouseEvent('dblclick'), rowIndex: 0 };
	    component.onGridRowHeaderDblClicked(event);

	    expect(spy).not.toHaveBeenCalled();
	  });

    it("should succeed when a row selection", () => {
      const ranges = [SelectionCellRange.createRowSelection(0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      const spy = jest.spyOn(component, "chooseItemForRow");     
      
      const event = { event: new MouseEvent('cblclick'), rowIndex: 0 };
	    component.onGridRowHeaderDblClicked(event);

	    expect(spy).toHaveBeenCalled();
	  });
	 });  

   describe('findTextOnKeyDown', () => {
    it('should findTextOnKeyDown', () => {
      component.findState.findIsExpanded = true;
      fixture.detectChanges();
      //expect(component.findTextInput).toBeTruthy();
      let event = new KeyboardEvent("keyup", {key: KeyboardEventKey.Enter});
      component.findTextOnKeyDown(event);
      event = new KeyboardEvent("keyup", {key: KeyboardEventKey.Enter, shiftKey: true});
      component.findTextOnKeyDown(event);
      event = new KeyboardEvent("keyup", {key: KeyboardEventKey.F3, shiftKey: true});
      component.findTextOnKeyDown(event);

      component.findTextInputEscaped();

      component.executeCommand(SpreadsheetRowCellCommandNames.ClipboardCopy);
    });
  });    
  

  describe("createVariableColumnInfo", () => {
    it("should createVariableColumnInfo", () => {
      const columnInfo = component.createItemColumnInfo();
      
      expect(columnInfo.fieldName).toBe('itemCell');
      expect(columnInfo.dataType).toBe(DataType.Object);
      expect(columnInfo.dataEntryMode).toBe(DataEntryMode.None);
    });    
  });    

  describe("createVariableColumnInfo", () => {
    it("should createVariableColumnInfo", () => {
      const columnInfo = component.createVariableColumnInfo(2, 'Test Variable');
      
      expect(columnInfo.fieldName).toBe('variableCells[2]');
      expect(columnInfo.fieldDisplayName).toBe('Test Variable');
      expect(columnInfo.dataType).toBe(DataType.Object);
      expect(columnInfo.dataEntryMode).toBe(DataEntryMode.None);
    });    
  });    


  describe('onRefreshGrid', () => {
    it('should refresh grid', () => {
    const refreshGridSpy = jest.spyOn(component.viewState, 'refreshGrid');
    component.onRefreshGrid();
    expect(refreshGridSpy).toHaveBeenCalledWith(ViewTableRowsChangedReason.refresh)
    });
  });

  describe('ngOnChanges', () => {
    it('should ngOnChanges', () => {
      component.assemblyMember.lookupVariables = [variable1.name];
      component.ngOnChanges({});
      expect(component.specificationVariablesCheckedItemIds.length).toBe(1);
      expect(component.specificationVariablesCheckedItemIds[0]).toEqual("twoChoices");

      expect(component.specificationVariablesSource.length).toBe(2);
      expect(component.specificationVariablesSource[0].id).toEqual("twoChoices");
      expect(component.specificationVariablesSource[1].id).toEqual("threeChoices");
    });
  });

  describe('onSpecificationVariablesChanged', () => {
    it('should check on via onSpecificationVariablesChanged when there are no variables yet', () => {
      const spy = jest.spyOn(component.assemblyMemberChanged, "emit");
      component.assemblyMember.lookupVariables = undefined;
      component.itemLookupTable.variables = [];

      component.specificationVariablesCheckedItemIds = [variable1.name];
      component.onSpecificationVariablesChanged();

      expect(component.assemblyMember.lookupVariables.length).toEqual(1);
      expect(component.assemblyMember.lookupVariables[0]).toEqual(variable1.name);

      expect(spy).toHaveBeenCalledTimes(1);

      // call again and verify that spy is not called again
      component.onSpecificationVariablesChanged();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should check off via onSpecificationVariablesChanged', () => {
      const spy = jest.spyOn(component.assemblyMemberChanged, "emit");
      component.assemblyMember.lookupVariables = [variable1.name, variable2.name];
      component.itemLookupTable.variables = [variable1, variable2];

      component.itemLookupTable.loadFromAssemblyMember(component.assemblyMember, [variable1, variable2], []);
      component.specificationVariablesCheckedItemIds = [variable1.name];

      expect(component.itemLookupTable.tableRows.length).toEqual(6);

      component.onSpecificationVariablesChanged();

      expect(component.assemblyMember.lookupVariables.length).toEqual(1);
      expect(component.assemblyMember.lookupVariables[0]).toEqual(variable1.name);

      expect(component.itemLookupTable.tableRows.length).toEqual(2);

      // the removed variable must also be pruned from itemLookupTable.variables so the
      // rebuilt columns stay in sync with each row's (now pruned) variableCells
      expect(component.itemLookupTable.variables.length).toEqual(1);
      expect(component.itemLookupTable.variables[0].name).toEqual(variable1.name);
      component.itemLookupTable.tableRows.forEach((row) => {
        expect(row.variableCells.length).toEqual(component.itemLookupTable.variables.length);
      });

      expect(spy).toHaveBeenCalled();
    });

    it('should check on onSpecificationVariablesChanged', () => {
      const spy = jest.spyOn(component.assemblyMemberChanged, "emit");
      component.assemblyMember.lookupVariables = [variable1.name];
      component.itemLookupTable.variables = [variable1];

      component.specificationVariablesCheckedItemIds = [variable1.name, variable2.name];
      component.onSpecificationVariablesChanged();

      expect(component.assemblyMember.lookupVariables.length).toEqual(2);
      expect(component.assemblyMember.lookupVariables[0]).toEqual(variable1.name);
      expect(component.assemblyMember.lookupVariables[1]).toEqual(variable2.name);

      expect(spy).toHaveBeenCalled();      
    });

    it('should check on onSpecificationVariablesChanged', () => {
      const spy = jest.spyOn(component.assemblyMemberChanged, "emit");
      component.assemblyMember.lookupVariables = [variable1.name];
      component.itemLookupTable.variables = [variable1];

      component.specificationVariablesCheckedItemIds = [variable1.name, variable2.name];
      component.onSpecificationVariablesChanged();

      expect(component.assemblyMember.lookupVariables.length).toEqual(2);
      expect(component.assemblyMember.lookupVariables[0]).toEqual(variable1.name);
      expect(component.assemblyMember.lookupVariables[1]).toEqual(variable2.name);

      expect(spy).toHaveBeenCalled();
    });

    it('should remove a variable with no choices without throwing on check off', () => {
      component.assemblyMember.lookupVariables = [variable3.name];
      component.itemLookupTable.variables = [variable3];

      component.specificationVariablesCheckedItemIds = [];

      // variable3 has zero choices - the prune step must be skipped (no choices[0] deref)
      expect(() => component.onSpecificationVariablesChanged()).not.toThrow();

      expect(component.assemblyMember.lookupVariables.length).toEqual(0);
      expect(component.itemLookupTable.variables.length).toEqual(0);
    });
  });

  describe('getSelectedRow', () => {
    it('should getSelectedRow', () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      
      const row  = new ItemLookupTableRow ();
      component.itemLookupTable.tableRows = [row];
      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      const selectedRow = component.getSelectedRow();

      expect(selectedRow).toBe(row);
    });

    it('should getSelectedRow', () => {
      const ranges = [SelectionCellRange.createColumnSelection(0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      const selectedRow = component.getSelectedRow();

      expect(selectedRow).toBeUndefined();
    });    
  });

  describe('chooseItemButtonIsDisabled', () => {
    const selection = new ViewSelection();
    const viewRow = new ViewRow();
    const viewRowBottom = ViewRow.createEmptyBottomRow();

    it('should not disable button when there are no rows', () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      selection.ranges = ranges;
      
      expect(component.chooseItemButtonIsDisabled).toBe(false);
    });

    it('should disable when non-data row selected', () => {
      const ranges = [SelectionCellRange.createCellSelection(1, 0, 1, 0)];
      selection.ranges = ranges;
      
      const row  = new ItemLookupTableRow ();
      component.itemLookupTable.tableRows = [row];

      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(component.viewState, "getRowAtIndex").mockReturnValue(viewRowBottom);

      expect(component.chooseItemButtonIsDisabled).toBe(true);
    });    

    it('should enable when real row cell selected', () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      selection.ranges = ranges;
      
      const row  = new ItemLookupTableRow ();
      viewRow.dataItem = row;
      component.itemLookupTable.tableRows = [row];

      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(component.viewState, "getRowAtIndex").mockReturnValue(viewRow);

      expect(component.chooseItemButtonIsDisabled).toBe(false);
    });    

    it('should enable when real row selected', () => {
      const ranges = [SelectionCellRange.createRowSelection(0, 0)];
      selection.ranges = ranges;
      
      const row  = new ItemLookupTableRow ();
      component.itemLookupTable.tableRows = [row];
      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(component.viewState, "getRowAtIndex").mockReturnValue(viewRow);

      expect(component.chooseItemButtonIsDisabled).toBe(false);
    });    

    it('should disable when column selected', () => {
      const ranges = [SelectionCellRange.createColumnSelection(0, 0)];
      selection.ranges = ranges;
      
      const row  = new ItemLookupTableRow ();
      viewRow.dataItem = row;
      component.itemLookupTable.tableRows = [row];

      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(component.viewState, "getRowAtIndex").mockReturnValue(viewRow);

      expect(component.chooseItemButtonIsDisabled).toBe(true);
    });        
  });

  describe('chooseItemForRow', () => {
    const selection = new ViewSelection();
    const viewRow = new ViewRow();
    const viewRowBottom = ViewRow.createEmptyBottomRow();

    it('should show snackbar when there are no rows', () => {
      const spy = jest.spyOn(component, 'showSnackbar');
      
      component.changeItemBrowserModal = new BsComponentModalComponent();
      component.chooseItemForRow();
      expect(spy).toHaveBeenCalled();
    });

    it('should do nothing when non-data row selected', () => {
      const ranges = [SelectionCellRange.createCellSelection(1, 0, 1, 0)];
      selection.ranges = ranges;
      
      const row  = new ItemLookupTableRow ();
      viewRow.dataItem = row;      
      component.itemLookupTable.tableRows = [row];

      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(component.viewState, "getRowAtIndex").mockReturnValue(viewRowBottom);

      const spy = jest.spyOn(component.changeItemBrowserModal, 'show');

      component.changeItemBrowserModal = new BsComponentModalComponent();
      component.chooseItemForRow();

      expect(spy).not.toHaveBeenCalled();
    });

    it('should show browser when data row selected', () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      selection.ranges = ranges;
      
      const row  = new ItemLookupTableRow ();
      component.itemLookupTable.tableRows = [row];
      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(component.viewState, "getRowAtIndex").mockReturnValue(viewRow);

      viewRow.dataItem = row;      
      component.changeItemBrowserModal = new BsComponentModalComponent();

      const spy = jest.spyOn(component.changeItemBrowserModal, 'show');

      component.chooseItemForRow();

      expect(spy).toHaveBeenCalled();
    });      
  });

  describe('closeUpdateItemDialog', () => {
    const selection = new ViewSelection();
    const viewRow = new ViewRow();

    it('should show browser when data row selected', () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      selection.ranges = ranges;
      
      const row  = new ItemLookupTableRow ();
      component.itemLookupTable.tableRows = [row];
      jest.spyOn(component.viewState, "getSelection").mockReturnValue(selection);
      jest.spyOn(component.viewState, "getRowAtIndex").mockReturnValue(viewRow);

      viewRow.dataItem = row;      
      component.changeItemBrowserModal = new BsComponentModalComponent();

      const spy = jest.spyOn(component.viewState, 'applyUserChange');
      const dto = new ItemDto();

      dto.id = 'id1';
      dto.code = '1234';
      const bli = BrowserListItem.createFromItemDto(dto, '');
      const event = { takeoffItems: [bli] };

      component.closeUpdateItemDialog(event, false);
      expect(spy).not.toHaveBeenCalled();

      component.closeUpdateItemDialog(event, true);
      expect(spy).toHaveBeenCalled();
      expect(row.itemCell.itemId).toBe('id1');
    });      
  });

  describe('onContextMenuItemClicked', () => {
    it('should not call with no arg', () => {
      const spy = jest.spyOn(component, "executeCommand");

      component.onContextMenuItemClicked(undefined);

      expect(spy).not.toHaveBeenCalled();
    });

    it('should call with a valid arg', () => {
      const command = { disabled: false, name: 'test' } as ContextMenuCommand;
      const sender = { selectedItem: command } as ContextMenu;

      const spy = jest.spyOn(component, "executeCommand");

      component.onContextMenuItemClicked(sender);

      expect(spy).toHaveBeenCalledWith('test');
    });
  });

  describe('writeUserSettings', () => {
	  it("should invoke writeUserSettings()", () => {
      component.viewInfo.columns = [new ViewColumnInfo('itemCell', 'Item', DataType.Object, 100)];
      component.viewInfo.changedByUser = true;
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      const spy = jest.spyOn(userAppSettingManager, "setSettingByKeys");     
	    component.writeUserSettings();
	    expect(spy).toHaveBeenCalled();
	  });
  });

  describe('loadUserSettings', () => {
	  it("should invoke loadUserSettings()", () => {
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      const spy = jest.spyOn(userAppSettingManager, "getSettingByKeys");     
	    component.loadUserSettings();
	    expect(spy).toHaveBeenCalled();
	  });
  });    
});
