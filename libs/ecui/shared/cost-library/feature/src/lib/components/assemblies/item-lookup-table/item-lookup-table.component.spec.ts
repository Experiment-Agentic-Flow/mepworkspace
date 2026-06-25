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
  SnackbarEntryMessageType,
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
import { ItemLookupTableVariableCell } from "./item-lookup-table-variable-cell";
import { DataEntryMode, DataType } from "@hcworkspace/ecui/utils-common-model";

describe(ItemLookupTableComponent.name, () => {
  let component: ItemLookupTableComponent;
  let fixture: ComponentFixture<ItemLookupTableComponent>;
  const variable1 = new Variable("id1", "twoChoices", "ft", [{ code: 11, name: "one 1" } as VariableChoice, { code: 12, name: "one 2"} as VariableChoice]);
  const variable2 = new Variable("id2", "threeChoices", "ft", [{ code: 21, name: "two 1"} as VariableChoice, { code: 22, name: "two 2"} as VariableChoice, {code: 23, name: "two 3"} as VariableChoice]);
  const variable3 = new Variable("id3", "zeroChoices", "ft");

  // Builds a data-item ViewRow whose dataItem carries the given item id, so that
  // ViewRow.isDataItemRow(row) is true and selection-derived state can be asserted.
  const makeDataRow = (itemId: string): ViewRow => {
    const dataRow = new ItemLookupTableRow();
    dataRow.itemCell = { itemId } as any;
    const row = new ViewRow();
    row.dataItem = dataRow;
    return row;
  };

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
    component['viewState'].noWaitForGrid = true;

    fixture.detectChanges();

    component['itemLookupTable'] = new ItemLookupTable();
    component.assemblyMember = new AssemblyMember();
    component.assemblyMember.lookupVariables = [];
    component.assemblyMember.items = [];
    component.variables = [variable1, variable2, variable3];
    component['viewInfo'] = new ViewInfo('', '', '', undefined, []);
    const titleBarService = TestBed.inject(TitleBarService);
    jest.spyOn(titleBarService, "selectedId$", "get").mockReturnValue(of(undefined));
    fixture.detectChanges();
  });

  describe('create', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
      expect(component['variablesLabel']).toEqual("costLibrary.createAssembly.itemLookupTable.variablesLabel");
      expect(component['variablesPlaceholder']).toEqual("costLibrary.createAssembly.itemLookupTable.variablesPlaceholder");
    });
  });

  describe('ngAfterViewChecked', () => {
    it('should apply pending focus without forcing change detection', () => {
      const focusSpy = jest.spyOn(component['focusHelper'], "setFocusOnPendingId");
      const detectSpy = jest.spyOn(component['changeDetectionRef'], "detectChanges");

      component.ngAfterViewChecked();

      expect(focusSpy).toHaveBeenCalled();
      // The blanket detectChanges() workaround must stay removed under OnPush.
      expect(detectSpy).not.toHaveBeenCalled();
    });
  });

  describe('initializeGridInteractions', () => {
    it('should do nothing (and not mark for check) when the spreadsheet is not yet available', () => {
      component['spreadsheet'] = undefined;
      const markSpy = jest.spyOn(component['changeDetectionRef'], "markForCheck");

      expect(() => component['initializeGridInteractions']()).not.toThrow();
      expect(markSpy).not.toHaveBeenCalled();
    });

    it('should install a menu filter that keeps only editing commands and seed selection', () => {
      const updateMenuForSelection = jest.fn();
      const menu = { menuItemFilter: undefined } as any;
      component['spreadsheet'] = { menu, updateMenuForSelection } as any;
      const markSpy = jest.spyOn(component['changeDetectionRef'], "markForCheck");

      component['initializeGridInteractions']();

      expect(menu.menuItemFilter).toBeDefined();
      expect(menu.menuItemFilter({ name: SpreadsheetRowCellCommandNames.Delete } as ContextMenuCommand)).toBe(true);
      expect(menu.menuItemFilter({ name: SpreadsheetRowCellCommandNames.ClipboardCopy } as ContextMenuCommand)).toBe(true);
      expect(menu.menuItemFilter({ name: 'unsupportedCommand' } as ContextMenuCommand)).toBe(false);
      // gridSelectionChanged(true) was invoked as part of seeding.
      expect(updateMenuForSelection).toHaveBeenCalled();
      expect(markSpy).toHaveBeenCalled();
    });
  });

  describe('onFocus', () => {
    it('should refresh selection state on window focus', () => {
      const cmdSpy = jest.spyOn(component['itemLookupTableCommands'], "spreadSheetSelectionChanged");
      const markSpy = jest.spyOn(component['changeDetectionRef'], "markForCheck");

      component['onFocus'](new FocusEvent('focus'));

      expect(cmdSpy).toHaveBeenCalled();
      expect(markSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should ngOnDestroy', () => {
      const spy = jest.spyOn(component['translationLanguageChanged'], "destroy");
      component.ngOnDestroy();
      expect(spy).toHaveBeenCalled();
    });
  });


  describe('onGridCommandKeyPressed', () => {
	  it("should invoke itemLookupTableCommands.gridCommandKeyPressed()", () => {
      const spy = jest.spyOn(component['itemLookupTableCommands'], "gridCommandKeyPressed");
      const event = new KeyboardEvent('key');
      component['onGridCommandKeyPressed'](event);
	    expect(spy).toHaveBeenCalledWith(event);
	  });
  });

  describe('onToolbarButton', () => {
	  it("should invoke itemLookupTableCommands.onToolbarButton()", () => {
      const spy = jest.spyOn(component['itemLookupTableCommands'], "onToolbarButton");
      component['onToolbarButton']('copy');
	    expect(spy).toHaveBeenCalledWith('copy');
	  });
  });

  describe('onGridClipboardChanged', () => {
	  it("should invoke itemLookupTableCommands.spreadSheetClipboardChanged()", () => {
      const spy = jest.spyOn(component['itemLookupTableCommands'], "spreadSheetClipboardChanged");
      component['onGridClipboardChanged']();
	    expect(spy).toHaveBeenCalled();
	  });
  });

  describe('onSpreadSheetSelectionChanged', () => {
	  it("should invoke itemLookupTableCommands.spreadSheetSelectionChanged()", () => {

      const spy = jest.spyOn(component['itemLookupTableCommands'], "spreadSheetSelectionChanged");
      component['onSpreadSheetSelectionChanged']();
	    expect(spy).toHaveBeenCalled();

	    component['onGridClipboardChanged']();
	  });
  });

   describe('onGridCellDblClicked', () => {
	  it("should fail if not an Item column cell selection", () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 1, 0, 1)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      component['changeItemBrowserModal'] = new BsComponentModalComponent();
      const snackbarSpy = jest.spyOn(component['snackbarService'], "show");

      const event = { event: new MouseEvent('cblclick'), rowIndex: 0, columnIndex: 0 };
	    component['onGridCellDblClicked'](event);

      // chooseItemForRow is not reached, so no snackbar/modal side-effect happens.
	    expect(snackbarSpy).not.toHaveBeenCalled();
	  });

    it("should succeed when an Item column cell is selected", () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      component['changeItemBrowserModal'] = new BsComponentModalComponent();
      // No rows -> chooseItemForRow advises the user via the snackbar.
      const snackbarSpy = jest.spyOn(component['snackbarService'], "show");

      const event = { event: new MouseEvent('dblclick'), rowIndex: 0, columnIndex: 0 };
	    component['onGridCellDblClicked'](event);

	    expect(snackbarSpy).toHaveBeenCalled();
	  });
  });

   describe('onGridRowHeaderDblClicked', () => {
	  it("should fail if not a row selection", () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      component['changeItemBrowserModal'] = new BsComponentModalComponent();
      const snackbarSpy = jest.spyOn(component['snackbarService'], "show");

      const event = { event: new MouseEvent('dblclick'), rowIndex: 0 };
	    component['onGridRowHeaderDblClicked'](event);

	    expect(snackbarSpy).not.toHaveBeenCalled();
	  });

    it("should succeed when a row selection", () => {
      const ranges = [SelectionCellRange.createRowSelection(0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      component['changeItemBrowserModal'] = new BsComponentModalComponent();
      const snackbarSpy = jest.spyOn(component['snackbarService'], "show");

      const event = { event: new MouseEvent('cblclick'), rowIndex: 0 };
	    component['onGridRowHeaderDblClicked'](event);

	    expect(snackbarSpy).toHaveBeenCalled();
	  });
	 });

   describe('findTextOnKeyDown', () => {
    it('should findTextOnKeyDown', () => {
      component['findState'].findIsExpanded = true;
      fixture.detectChanges();

      let event = new KeyboardEvent("keyup", {key: KeyboardEventKey.Enter});
      component['findTextOnKeyDown'](event);
      event = new KeyboardEvent("keyup", {key: KeyboardEventKey.Enter, shiftKey: true});
      component['findTextOnKeyDown'](event);
      event = new KeyboardEvent("keyup", {key: KeyboardEventKey.F3, shiftKey: true});
      component['findTextOnKeyDown'](event);

      component['findTextInputEscaped']();
      expect(component['findState'].findIsExpanded).toBe(false);

      component['executeCommand'](SpreadsheetRowCellCommandNames.ClipboardCopy);
    });
  });


  describe("createItemColumnInfo", () => {
    it("should createItemColumnInfo", () => {
      const columnInfo = component['createItemColumnInfo']();

      expect(columnInfo.fieldName).toBe('itemCell');
      expect(columnInfo.dataType).toBe(DataType.Object);
      expect(columnInfo.dataEntryMode).toBe(DataEntryMode.None);
    });
  });

  describe("createVariableColumnInfo", () => {
    it("should createVariableColumnInfo", () => {
      const columnInfo = component['createVariableColumnInfo'](2, 'Test Variable');

      expect(columnInfo.fieldName).toBe('variableCells[2]');
      expect(columnInfo.fieldDisplayName).toBe('Test Variable');
      expect(columnInfo.dataType).toBe(DataType.Object);
      expect(columnInfo.dataEntryMode).toBe(DataEntryMode.None);
    });
  });


  describe('onRefreshGrid', () => {
    it('should refresh grid', () => {
    const refreshGridSpy = jest.spyOn(component['viewState'], 'refreshGrid');
    component['onRefreshGrid']();
    expect(refreshGridSpy).toHaveBeenCalledWith(ViewTableRowsChangedReason.refresh)
    });
  });

  describe('isChoosable', () => {
    it('should mark the item cell column as choosable and not read-only', () => {
      const info = component['isChoosable']({}, 'itemCell');
      expect(info.isChoosableColumn).toBe(true);
      expect(info.canOpenChooser).toBe(true);
      expect(info.isReadOnly).toBe(false);
    });

    it('should not mark a non-item-cell column as choosable', () => {
      const info = component['isChoosable']({}, 'variableCells[0]');
      expect(info.isChoosableColumn).toBe(false);
      expect(info.canOpenChooser).toBe(false);
      expect(info.isReadOnly).toBe(false);
    });
  });

  describe('queryCommand', () => {
    it('should delegate to the ItemLookupTableCommands.queryCommand', () => {
      const spy = jest.spyOn(component['itemLookupTableCommands'], 'queryCommand').mockReturnValue(true);
      const result = component['queryCommand']('someCommand', true);
      expect(spy).toHaveBeenCalledWith('someCommand', true);
      expect(result).toBe(true);
    });

    it("should default reloadCommandState to false", () => {
      const spy = jest.spyOn(component['itemLookupTableCommands'], 'queryCommand').mockReturnValue(false);

      component['queryCommand']('someCommand');

      expect(spy).toHaveBeenCalledWith('someCommand', false);
    });
  });

  describe('ngOnChanges', () => {
    it('should ngOnChanges', () => {
      component.assemblyMember.lookupVariables = [variable1.name];
      component.ngOnChanges({});
      expect(component['specificationVariablesCheckedItemIds'].length).toBe(1);
      expect(component['specificationVariablesCheckedItemIds'][0]).toEqual("twoChoices");

      expect(component['specificationVariablesSource'].length).toBe(2);
      expect(component['specificationVariablesSource'][0].id).toEqual("twoChoices");
      expect(component['specificationVariablesSource'][1].id).toEqual("threeChoices");
    });

    it("should not clear undo/redo or refresh when the lookup table is unchanged", () => {
      // same() returning true => changed=false => both guarded blocks are skipped
      jest.spyOn(component['itemLookupTable'], "same").mockReturnValue(true);
      const clearSpy = jest.spyOn(component['undoRedoStack'], "clear");
      const refreshSpy = jest.spyOn(component as any, "onRefreshGrid");

      component.ngOnChanges({});

      expect(clearSpy).not.toHaveBeenCalled();
      expect(refreshSpy).not.toHaveBeenCalled();
    });
  });

  describe('onSpecificationVariablesChanged', () => {
    it('should check on via onSpecificationVariablesChanged when there are no variables yet', () => {
      const spy = jest.spyOn(component.assemblyMemberChanged, "emit");
      component.assemblyMember.lookupVariables = undefined;
      component['itemLookupTable'].variables = [];

      component['specificationVariablesCheckedItemIds'] = [variable1.name];
      component['onSpecificationVariablesChanged']();

      expect(component.assemblyMember.lookupVariables.length).toEqual(1);
      expect(component.assemblyMember.lookupVariables[0]).toEqual(variable1.name);

      expect(spy).toHaveBeenCalledTimes(1);

      // call again and verify that spy is not called again
      component['onSpecificationVariablesChanged']();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should check off via onSpecificationVariablesChanged', () => {
      const spy = jest.spyOn(component.assemblyMemberChanged, "emit");
      component.assemblyMember.lookupVariables = [variable1.name, variable2.name];
      component['itemLookupTable'].variables = [variable1, variable2];

      component['itemLookupTable'].loadFromAssemblyMember(component.assemblyMember, [variable1, variable2], []);
      component['specificationVariablesCheckedItemIds'] = [variable1.name];

      expect(component['itemLookupTable'].tableRows.length).toEqual(6);

      component['onSpecificationVariablesChanged']();

      expect(component.assemblyMember.lookupVariables.length).toEqual(1);
      expect(component.assemblyMember.lookupVariables[0]).toEqual(variable1.name);

      expect(component['itemLookupTable'].tableRows.length).toEqual(2);

      // the removed variable must also be pruned from itemLookupTable.variables so the
      // rebuilt columns stay in sync with each row's (now pruned) variableCells
      expect(component['itemLookupTable'].variables.length).toEqual(1);
      expect(component['itemLookupTable'].variables[0].name).toEqual(variable1.name);
      component['itemLookupTable'].tableRows.forEach((row) => {
        expect(row.variableCells.length).toEqual(component['itemLookupTable'].variables.length);
      });

      expect(spy).toHaveBeenCalled();
    });

    it('should check on onSpecificationVariablesChanged', () => {
      const spy = jest.spyOn(component.assemblyMemberChanged, "emit");
      component.assemblyMember.lookupVariables = [variable1.name];
      component['itemLookupTable'].variables = [variable1];

      component['specificationVariablesCheckedItemIds'] = [variable1.name, variable2.name];
      component['onSpecificationVariablesChanged']();

      expect(component.assemblyMember.lookupVariables.length).toEqual(2);
      expect(component.assemblyMember.lookupVariables[0]).toEqual(variable1.name);
      expect(component.assemblyMember.lookupVariables[1]).toEqual(variable2.name);

      expect(spy).toHaveBeenCalled();
    });

    it('should check on onSpecificationVariablesChanged again', () => {
      const spy = jest.spyOn(component.assemblyMemberChanged, "emit");
      component.assemblyMember.lookupVariables = [variable1.name];
      component['itemLookupTable'].variables = [variable1];

      component['specificationVariablesCheckedItemIds'] = [variable1.name, variable2.name];
      component['onSpecificationVariablesChanged']();

      expect(component.assemblyMember.lookupVariables.length).toEqual(2);
      expect(component.assemblyMember.lookupVariables[0]).toEqual(variable1.name);
      expect(component.assemblyMember.lookupVariables[1]).toEqual(variable2.name);

      expect(spy).toHaveBeenCalled();
    });

    it('should remove a variable with no choices without throwing on check off', () => {
      component.assemblyMember.lookupVariables = [variable3.name];
      component['itemLookupTable'].variables = [variable3];

      component['specificationVariablesCheckedItemIds'] = [];

      // variable3 has zero choices - the prune step must be skipped (no choices[0] deref)
      expect(() => component['onSpecificationVariablesChanged']()).not.toThrow();

      expect(component.assemblyMember.lookupVariables.length).toEqual(0);
      expect(component['itemLookupTable'].variables.length).toEqual(0);
    });

    it("should not re-add a checked variable that is already a lookup variable", () => {
      // currentIds=[twoChoices], checked adds threeChoices, but it is already in lookupVariables
      component['itemLookupTable'].variables = [variable1];
      component.assemblyMember.lookupVariables = [variable2.name];
      component['specificationVariablesCheckedItemIds'] = [variable1.name, variable2.name];
      const emitSpy = jest.spyOn(component.assemblyMemberChanged, "emit");

      component['onSpecificationVariablesChanged']();

      // nothing changed -> no duplicate push and no save/emit
      expect(component.assemblyMember.lookupVariables).toEqual([variable2.name]);
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it("should ignore an unchecked variable that is not in lookupVariables", () => {
      // currentIds=[twoChoices] is unchecked, but lookupVariables does not contain it
      component['itemLookupTable'].variables = [variable1];
      component.assemblyMember.lookupVariables = [];
      component['specificationVariablesCheckedItemIds'] = [];
      const emitSpy = jest.spyOn(component.assemblyMemberChanged, "emit");

      component['onSpecificationVariablesChanged']();

      expect(component.assemblyMember.lookupVariables).toEqual([]);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('gridSelectionChanged', () => {
    it('should update tooltips, update the menu and mark for check', () => {
      const selection = new ViewSelection();
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      jest.spyOn(component['viewState'], "getActiveRow").mockReturnValue(undefined);
      const updateMenuForSelection = jest.fn();
      component['spreadsheet'] = { updateMenuForSelection } as any;
      const tooltipSpy = jest.spyOn(component['toolbarHelper'], "updateTooltips");
      const markSpy = jest.spyOn(component['changeDetectionRef'], "markForCheck");

      component['gridSelectionChanged']();

      expect(tooltipSpy).toHaveBeenCalled();
      expect(updateMenuForSelection).toHaveBeenCalledWith(selection);
      expect(markSpy).toHaveBeenCalled();
    });

    it('should handle the selected item when the active row changes', () => {
      const row = makeDataRow('item-9');
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(new ViewSelection());
      jest.spyOn(component['viewState'], "getActiveRow").mockReturnValue(row);
      component['spreadsheet'] = undefined;
      component['activeGridRow'] = undefined;
      component['currentlySelectedItemId'] = undefined;

      component['gridSelectionChanged']();

      // The "changed" branch updates the active row and seeds the selected item.
      expect(component['activeGridRow']).toBe(row);
      expect(component['currentlySelectedItemId']).toBe('item-9');
    });

    it('should only notify selection change when the active row is unchanged', () => {
      const row = new ViewRow();
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(new ViewSelection());
      jest.spyOn(component['viewState'], "getActiveRow").mockReturnValue(row);
      component['spreadsheet'] = undefined;
      component['activeGridRow'] = row;
      component['currentlySelectedItemId'] = undefined;
      const cmdSpy = jest.spyOn(component['itemLookupTableCommands'], "spreadSheetSelectionChanged");

      component['gridSelectionChanged']();

      expect(cmdSpy).toHaveBeenCalled();
      // The "else" branch does not run gridSelectedItemChanged, so no id is captured.
      expect(component['currentlySelectedItemId']).toBeUndefined();
    });

    it('should refresh even when the active row is unchanged if forceRefresh is set', () => {
      const row = makeDataRow('item-5');
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(new ViewSelection());
      jest.spyOn(component['viewState'], "getActiveRow").mockReturnValue(row);
      component['spreadsheet'] = undefined;
      component['activeGridRow'] = row;
      component['currentlySelectedItemId'] = undefined;

      component['gridSelectionChanged'](true);

      expect(component['currentlySelectedItemId']).toBe('item-5');
    });
  });

  describe('gridSelectedItemChanged', () => {
    it('should capture the selected item id for a data row and mark for check', () => {
      const row = makeDataRow('item-7');
      const cmdSpy = jest.spyOn(component['itemLookupTableCommands'], "spreadSheetSelectionChanged");
      const markSpy = jest.spyOn(component['changeDetectionRef'], "markForCheck");

      component['gridSelectedItemChanged'](row);

      expect(component['currentlySelectedItemId']).toBe('item-7');
      expect(cmdSpy).toHaveBeenCalled();
      expect(markSpy).toHaveBeenCalled();
    });

    it('should still notify and mark for check when no row is supplied', () => {
      const cmdSpy = jest.spyOn(component['itemLookupTableCommands'], "spreadSheetSelectionChanged");
      const markSpy = jest.spyOn(component['changeDetectionRef'], "markForCheck");

      component['gridSelectedItemChanged'](undefined);

      expect(cmdSpy).toHaveBeenCalled();
      expect(markSpy).toHaveBeenCalled();
    });
  });

  describe('languageChanged', () => {
    it('should refresh labels and mark for check on a language change', () => {
      const markSpy = jest.spyOn(component['changeDetectionRef'], "markForCheck");

      component['languageChanged']();

      expect(component['variablesLabel']).toEqual("costLibrary.createAssembly.itemLookupTable.variablesLabel");
      expect(markSpy).toHaveBeenCalled();
    });
  });

  describe('getSelectedRow', () => {
    it('should getSelectedRow', () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;

      const row  = new ItemLookupTableRow ();
      component['itemLookupTable'].tableRows = [row];
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      const selectedRow = component['getSelectedRow']();

      expect(selectedRow).toBe(row);
    });

    it('should getSelectedRow undefined for a column selection', () => {
      const ranges = [SelectionCellRange.createColumnSelection(0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      const selectedRow = component['getSelectedRow']();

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

      expect(component['chooseItemButtonIsDisabled']).toBe(false);
    });

    it('should disable when non-data row selected', () => {
      const ranges = [SelectionCellRange.createCellSelection(1, 0, 1, 0)];
      selection.ranges = ranges;

      const row  = new ItemLookupTableRow ();
      component['itemLookupTable'].tableRows = [row];

      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      jest.spyOn(component['viewState'], "getRowAtIndex").mockReturnValue(viewRowBottom);

      expect(component['chooseItemButtonIsDisabled']).toBe(true);
    });

    it('should enable when real row cell selected', () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      selection.ranges = ranges;

      const row  = new ItemLookupTableRow ();
      viewRow.dataItem = row;
      component['itemLookupTable'].tableRows = [row];

      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      jest.spyOn(component['viewState'], "getRowAtIndex").mockReturnValue(viewRow);

      expect(component['chooseItemButtonIsDisabled']).toBe(false);
    });

    it('should enable when real row selected', () => {
      const ranges = [SelectionCellRange.createRowSelection(0, 0)];
      selection.ranges = ranges;

      const row  = new ItemLookupTableRow ();
      component['itemLookupTable'].tableRows = [row];
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      jest.spyOn(component['viewState'], "getRowAtIndex").mockReturnValue(viewRow);

      expect(component['chooseItemButtonIsDisabled']).toBe(false);
    });

    it('should disable when column selected', () => {
      const ranges = [SelectionCellRange.createColumnSelection(0, 0)];
      selection.ranges = ranges;

      const row  = new ItemLookupTableRow ();
      viewRow.dataItem = row;
      component['itemLookupTable'].tableRows = [row];

      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      jest.spyOn(component['viewState'], "getRowAtIndex").mockReturnValue(viewRow);

      expect(component['chooseItemButtonIsDisabled']).toBe(true);
    });
  });

  describe('chooseItemForRow', () => {
    const selection = new ViewSelection();
    const viewRow = new ViewRow();
    const viewRowBottom = ViewRow.createEmptyBottomRow();

    it('should show snackbar when there are no rows', () => {
      const snackbarSpy = jest.spyOn(component['snackbarService'], 'show');

      component['changeItemBrowserModal'] = new BsComponentModalComponent();
      component['chooseItemForRow']();

      expect(snackbarSpy).toHaveBeenCalled();
    });

    it('should do nothing when non-data row selected', () => {
      const ranges = [SelectionCellRange.createCellSelection(1, 0, 1, 0)];
      selection.ranges = ranges;

      const row  = new ItemLookupTableRow ();
      viewRow.dataItem = row;
      component['itemLookupTable'].tableRows = [row];

      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      jest.spyOn(component['viewState'], "getRowAtIndex").mockReturnValue(viewRowBottom);

      component['changeItemBrowserModal'] = new BsComponentModalComponent();
      const spy = jest.spyOn(component['changeItemBrowserModal'], 'show');

      component['chooseItemForRow']();

      expect(spy).not.toHaveBeenCalled();
    });

    it('should show browser when data row selected', () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      selection.ranges = ranges;

      const row  = new ItemLookupTableRow ();
      component['itemLookupTable'].tableRows = [row];
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      jest.spyOn(component['viewState'], "getRowAtIndex").mockReturnValue(viewRow);

      viewRow.dataItem = row;
      component['changeItemBrowserModal'] = new BsComponentModalComponent();

      const spy = jest.spyOn(component['changeItemBrowserModal'], 'show');

      component['chooseItemForRow']();

      expect(spy).toHaveBeenCalled();
    });

    it("should do nothing when there is no browser modal", () => {
      component['changeItemBrowserModal'] = undefined;
      const row = new ItemLookupTableRow();
      component['itemLookupTable'].tableRows = [row];

      expect(() => component['chooseItemForRow']()).not.toThrow();
      expect(component['showingUpdateItemBrowserDialog']).toBeFalsy();
    });

    it("should build the dialog subtitle from the row's variable cells", () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      const selection = new ViewSelection();
      selection.ranges = ranges;

      const row = new ItemLookupTableRow();
      row.variableCells = [
        new ItemLookupTableVariableCell(11, 'one 1', 'twoChoices'),
        new ItemLookupTableVariableCell(21, 'two 1', 'threeChoices'),
      ];
      component['itemLookupTable'].tableRows = [row];
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);

      component['changeItemBrowserModal'] = new BsComponentModalComponent();
      const showSpy = jest.spyOn(component['changeItemBrowserModal'], 'show');

      component['chooseItemForRow']();

      expect(showSpy).toHaveBeenCalled();
      // the variableCells.map callback ran for both cells
      expect(component['browserSingleSelectData'].dialogSubTitle).toContain('twoChoices = ');
      expect(component['browserSingleSelectData'].dialogSubTitle).toContain('threeChoices = ');
    });
  });

  describe('closeUpdateItemDialog', () => {
    const selection = new ViewSelection();
    const viewRow = new ViewRow();

    it('should apply the chosen item when confirmed', () => {
      const ranges = [SelectionCellRange.createCellSelection(0, 0, 0, 0)];
      selection.ranges = ranges;

      const row  = new ItemLookupTableRow ();
      component['itemLookupTable'].tableRows = [row];
      jest.spyOn(component['viewState'], "getSelection").mockReturnValue(selection);
      jest.spyOn(component['viewState'], "getRowAtIndex").mockReturnValue(viewRow);

      viewRow.dataItem = row;
      component['changeItemBrowserModal'] = new BsComponentModalComponent();

      const spy = jest.spyOn(component['viewState'], 'applyUserChange');
      const dto = new ItemDto();

      dto.id = 'id1';
      dto.code = '1234';
      const bli = BrowserListItem.createFromItemDto(dto, '');
      const event = { takeoffItems: [bli] };

      component['closeUpdateItemDialog'](event, false);
      expect(spy).not.toHaveBeenCalled();

      component['closeUpdateItemDialog'](event, true);
      expect(spy).toHaveBeenCalled();
      expect(row.itemCell.itemId).toBe('id1');
    });
  });

  describe('onContextMenuItemClicked', () => {
    it('should not call executeCommand with no arg', () => {
      const spy = jest.spyOn(component['itemLookupTableCommands'], "executeCommand");

      component['onContextMenuItemClicked'](undefined);

      expect(spy).not.toHaveBeenCalled();
    });

    it('should call executeCommand with a valid arg', () => {
      const command = { disabled: false, name: 'test' } as ContextMenuCommand;
      const sender = { selectedItem: command } as ContextMenu;

      const spy = jest.spyOn(component['itemLookupTableCommands'], "executeCommand");

      component['onContextMenuItemClicked'](sender);

      expect(spy).toHaveBeenCalledWith('test', undefined);
    });

    it("should not call executeCommand for a disabled command", () => {
      const command = { disabled: true, name: 'test' } as ContextMenuCommand;
      const sender = { selectedItem: command } as ContextMenu;
      const spy = jest.spyOn(component['itemLookupTableCommands'], "executeCommand");

      component['onContextMenuItemClicked'](sender);

      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('writeUserSettings', () => {
	  it("should invoke writeUserSettings()", () => {
      component['viewInfo'].columns = [new ViewColumnInfo('itemCell', 'Item', DataType.Object, 100)];
      component['viewInfo'].changedByUser = true;
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      const spy = jest.spyOn(userAppSettingManager, "setSettingByKeys");
	    component['writeUserSettings']();
	    expect(spy).toHaveBeenCalled();
	  });

    it("should not persist when the width equals the default column width", () => {
      // defaultItemColumnWidth is 250 - the typeof-number && != default branch must be false
      component['viewInfo'].columns = [new ViewColumnInfo('itemCell', 'Item', DataType.Object, 250)];
      component['viewInfo'].changedByUser = true;
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      const spy = jest.spyOn(userAppSettingManager, "setSettingByKeys");

      component['writeUserSettings']();

      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('loadUserSettings', () => {
	  it("should invoke loadUserSettings()", () => {
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      const spy = jest.spyOn(userAppSettingManager, "getSettingByKeys");
	    component['loadUserSettings']();
	    expect(spy).toHaveBeenCalled();
	  });

    it("should store the persisted item-cell width when one is returned", () => {
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      jest.spyOn(userAppSettingManager, "getSettingByKeys").mockReturnValue(of(321));

      component['itemCellColumnWidth'] = undefined;
      component['loadUserSettings']();

      expect(component['itemCellColumnWidth']).toBe(321);
    });

    it("should ignore a falsy persisted item-cell width", () => {
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      jest.spyOn(userAppSettingManager, "getSettingByKeys").mockReturnValue(of(0));

      component['itemCellColumnWidth'] = undefined;
      component['loadUserSettings']();

      expect(component['itemCellColumnWidth']).toBeUndefined();
    });
  });

  describe('viewState subscriptions', () => {
    it("should refresh selection state when selectionChanged$ emits", () => {
      const gridSpy = jest.spyOn(component as any, "gridSelectionChanged");

      (component['viewState'] as any)['selectionChangedSubject'].next(new ViewSelection());

      expect(gridSpy).toHaveBeenCalled();
    });

    it("should handle the active row when selectedItemChanged$ emits", () => {
      const row = makeDataRow('item-sub');
      jest.spyOn(component['viewState'], "getActiveRow").mockReturnValue(row);
      const selectedSpy = jest.spyOn(component as any, "gridSelectedItemChanged");

      (component['viewState'] as any)['selectedItemChangedSubject'].next();

      expect(selectedSpy).toHaveBeenCalledWith(row);
      expect(component['currentlySelectedItemId']).toBe('item-sub');
    });
  });

  describe('unsubscribeAndClearSubscriptions', () => {
    it("should unsubscribe a present changeSubject", () => {
      const unsubscribe = jest.fn();
      component['changeSubject'] = { unsubscribe } as any;

      component['unsubscribeAndClearSubscriptions']();

      expect(unsubscribe).toHaveBeenCalled();
      expect(component['changeSubject']).toBeUndefined();
    });
  });

  describe('setFocusOnGrid', () => {
    it("should set focus on the grid even when there is no active element", () => {
      const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, 'activeElement');
      Object.defineProperty(document, 'activeElement', { configurable: true, get: () => null });
      const focusSpy = jest.spyOn(component['viewState'], "setFocusOnGrid").mockImplementation(() => {});

      try {
        expect(() => component['setFocusOnGrid']()).not.toThrow();
        expect(focusSpy).toHaveBeenCalled();
      } finally {
        if (descriptor) {
          Object.defineProperty(document, 'activeElement', descriptor);
        } else {
          delete (document as any).activeElement;
        }
      }
    });
  });

  describe('showSnackbar', () => {
    it("should default to a success message", () => {
      const spy = jest.spyOn(component['snackbarService'], "show");

      component['showSnackbar']('hello');

      expect(spy).toHaveBeenCalledWith(
        "twineworkspace-estimates",
        SnackbarEntryMessageType.Success,
        'hello',
        expect.anything(),
        undefined,
        undefined
      );
    });
  });

});
