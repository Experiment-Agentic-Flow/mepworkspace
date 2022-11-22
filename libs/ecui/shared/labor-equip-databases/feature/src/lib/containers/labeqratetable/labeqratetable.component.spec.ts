import { CellType } from "@grapecity/wijmo.grid";
import { Menu } from "@grapecity/wijmo.input";
import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing";
import { LabEqRateTableComponent, PtbItemNames } from "./labeqratetable.component";
//import { LabEqRateTableRowComponent } from "../../components/labeqdbrow/labeqdb-row.component";
import { MatIcon, MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from "@angular/router/testing";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { Store } from "@ngrx/store";
import { of } from "rxjs";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, /*, LabEqRateTableService, LabEqRateTablesFacade*/ 
LabEqTradesFacade} from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { ChangeDetectorRef, Component, ElementRef, Input } from "@angular/core";
import { LaborEquipDatabasesConfig } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import {
  SnackbarService,
  TextInputComponent,
  PrimaryButtonComponent,
  SpinnerComponent,
  BsComponentModalComponent,
  IconButtonComponent,
  KeyboardEventKey,
  CustomCheckBoxComponent,
  TwineSpreadsheetModule,
  ViewSettingsDto,
  SidePanelComponent,
  ContextMenuCommand,
  CommandRouter,
  SnackbarEntryActionType,
  SpreadsheetRowCellCommandNames,
  SpreadsheetComponent,
  CommandInfo
} from "@hcworkspace/ecui/ui-common";
import { ChangeMethod, TrackableChange, TrackableChangeUpdate, UtilsCommonModule } from "@hcworkspace/ecui/utils-common";
import { NavigationFacade } from '@hcworkspace/shared/application/shell/data-access';
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { TradePieceListCheckBoxChange, TradePieceListSidePanelComponent } from "../tradepiecelist-sidepanel/tradepiecelist-sidepanel.component";
import { WjContextMenu, WjMenu } from "@grapecity/wijmo.angular2.input";
import { WjFlexGrid, WjFlexGridCellTemplate, WjFlexGridColumn } from "@grapecity/wijmo.angular2.grid";
import { FormatDatePipe } from "libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe";
import { StateService } from "libs/ecui/shared/components/src/application-services/state.service";
import { LabEqRateTable, LabEqRateTableMemberRow } from "./labeqratetable-viewrec-manager";
import { ViewSelection } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-selection";
import { SpreadsheetClipboard } from "libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard";

@Component({    selector: 'mat-icon',    template: '<span></span>'})
class MockMatIconComponent {    @Input() svgIcon: any;    @Input() fontSet: any;    @Input() fontIcon: any;}

describe(LabEqRateTableComponent.name, () => {
  let component: LabEqRateTableComponent;
  let fixture: ComponentFixture<LabEqRateTableComponent>;

  beforeEach(waitForAsync(() => {
    const stateServiceStub = <any>{
      get userSettings$() {
        return of({ value: { } });
      },
      saveUserSettings: (settings: any) => {},
      updateUserSettings: (propertyPath: string, data: any) => {}
    };

    const LabEqRateTableFacadeStub = <any>{
      get allLabEqRateTables$() {
        return of([]);
      },
      get loaded$() {
        return of(true);
      },
      get error$() {
        return of({});
      },           
      get restoredLabEqRateTable$() {
        return of(undefined);
      },
      get deletedLabEqRateTable$() {
        return of(undefined);
      },
      get duplicatedLabEqRateTableId$() {
        return of(undefined);
      },
      get updateError$() {
        return of(undefined);
      },
      get createdId$() {
        return of(undefined);
      },
      get getCreated$() {
        return of(undefined);
      },
      get getUpdated$() {
        return of(undefined);
      },
      get getDuplicatedLabEqRateTable$() {
        return of(undefined);
      },
      get restoredLabEqRateTableId$() {
        return of(undefined);
      },
      updateLabEqRateTable: () => {},
      loadAllLabEqRateTables: () => {},
      clearDeletedLabEqRateTable: () => {},
      clearRestoredLabEqRateTable: () => {},
      clearLabEqRateTable: () => {},
      deleteLabEqRateTable: () => {},
      duplicateLabEqRateTable: () => {},
      restoreLabEqRateTable: () => {},
      clearDuplicatedLabEqRateTable: () => {},
      clearCreatedLabEqRateTable: () => {}
    };

    const LabEqTradesFacadeStub = <any>{
      get allLabEqTrades$() {
        return of([]);
      },
      get loaded$() {
        return of(true);
      },
      get error$() {
        return of({});
      },           
      get restoredLabEqTrade$() {
        return of(undefined);
      },
      get deletedLabEqTrade$() {
        return of(undefined);
      },
      get duplicatedLabEqTradeId$() {
        return of(undefined);
      },
      get updateError$() {
        return of(undefined);
      },
      get createdId$() {
        return of(undefined);
      },
      get getCreated$() {
        return of(undefined);
      },
      get getUpdated$() {
        return of(undefined);
      },
      get getDuplicatedLabEqTrade$() {
        return of(undefined);
      },
      get restoredLabEqTradeId$() {
        return of(undefined);
      },
      updateLabEqTrade: () => {},
      loadAllLabEqTrades: (databaseId: string) => {},
      clearDeletedLabEqTrade: () => {},
      clearRestoredLabEqTrade: () => {},
      clearLabEqTrade: () => {},
      deleteLabEqTrade: () => {},
      duplicateLabEqTrade: () => {},
      restoreLabEqTrade: () => {},
      clearDuplicatedLabEqTrade: () => {},
      clearCreatedLabEqTrade: () => {}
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

    const licenseFacadeStub = {
      get featureFlagData$() { return of({ Twine_LaborRate: true }) },
      get flagsLoaded$() { return of(true) }
    };
    
    TestBed.configureTestingModule({
      declarations: [
        LabEqRateTableComponent, 
        TradePieceListSidePanelComponent, 
        CustomCheckBoxComponent,
        TextInputComponent, 
        FormatDatePipe,        
        WjMenu,
        WjContextMenu,
        WjFlexGrid,
        WjFlexGridColumn,
        WjFlexGridCellTemplate,
        IconButtonComponent, 
        SpinnerComponent, 
        PrimaryButtonComponent, 
        BsComponentModalComponent ],
      imports: [
        UtilsCommonModule,
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineSpreadsheetModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        //{ provide: LabEqRateTablesFacade, useFactory: () => LabEqRateTableFacadeStub },
        { provide: LabEqTradesFacade, useFactory: () => LabEqTradesFacadeStub },
        { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: "http://localhost:49792/labeqdbs" } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () =>  navigationFacadeStub }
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
    fixture = TestBed.createComponent(LabEqRateTableComponent);
    component = fixture.componentInstance;
    component.viewState.noWaitForGrid = true;

    fixture.detectChanges();

    let allLabEqRateTableDtos: LabEqRateTableDto[] = [];

    // tslint:disable: no-bitwise
    //All LabEqRateTable
    let labEqRateTableDto = new LabEqRateTableDto();
    labEqRateTableDto.id = "1";
    labEqRateTableDto.name = "Test 1";
    allLabEqRateTableDtos.push(labEqRateTableDto);

    labEqRateTableDto = new LabEqRateTableDto();
    labEqRateTableDto.id = "2";
    labEqRateTableDto.name = "Test 2";
    allLabEqRateTableDtos.push(labEqRateTableDto);

    component.allLabEqRateTables = allLabEqRateTableDtos;
    // component.matchcase = false;
    // component.matchwholeword = false;

    component.labEqRateTable = new LabEqRateTable(allLabEqRateTableDtos[0]);
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
  
  it("should parseRateTableIdFromRouter", () => {
    const id = component.parseRateTableIdFromUrl("/labor/ratetable/123")
    expect(id).toBe("123");
  });

  it("should SidePanel", () => {
    // sidepanel does not always get created in time for these tests
    if ( ! component.sidePanel)
      component.sidePanel = new SidePanelComponent();

    component.onOpenSidePanel();
    expect(component.sidePanel.isVisible).toBe(true);
    component.onCloseSidePanel();
    expect(component.sidePanel.isVisible).toBe(false);
  });

  it("should createPanelToolbarItems", () => {
    const items = component.createPanelToolbarItems();
    expect(items.length).toBe(3);
    expect(items.firstOrDefault(item => item.name == PtbItemNames.TradePieceList)).toBeTruthy();
  });

  it("should ngAfterViewChecked", () => {
    // const divElem = new HTMLElement();
    // const divref = new ElementRef(divElem);
    // component.gridDiv = divref;
    // component.ngAfterViewChecked();
    component.gridDiv = undefined;
    component.ngAfterViewChecked();
  });

  it("should ngOnDestroy", () => {
    component.ngOnDestroy();

    // additional coverage (else coverage)
    component.unsubscribeAndClearSubscriptions();
  });

  it("should spreadSheetSelectionChanged, spreadSheetClipboardChanged", () => {
    component.spreadSheetSelectionChanged();
    component.spreadSheetClipboardChanged();
  });

  it("should gridCellClicked, gridCellDblClicked, gridRowHeaderDblClicked", () => {
    const event = { event: new MouseEvent("click"), rowIndex: 0,  columnIndex: 0 };
    component.gridCellClicked(event);
    component.gridCellDblClicked(event);
    component.gridRowHeaderDblClicked(event);
  });

  it("should gridCommandKeyPressed, onToolbarButton", () => {
    // spreadsheet might not exist yet due to angular setup delays
    if ( ! component.spreadsheet)
      component.spreadsheet= new SpreadsheetComponent(component.translation, new CommandRouter(), new CommandInfo(), new SpreadsheetClipboard(), undefined, undefined, undefined);

    component.queryClipboardCut();
    const kbo = {key: "X", preventDefault: () => {}};
    component.gridCommandKeyPressed(kbo as KeyboardEvent);

    component.queryClipboardCopy();
    kbo.key = "C";
    component.gridCommandKeyPressed(kbo as KeyboardEvent);

    kbo.key = "V";
    component.gridCommandKeyPressed(kbo as KeyboardEvent);

    component.queryDelete();
    kbo.key = KeyboardEventKey.Delete;
    component.gridCommandKeyPressed(kbo as KeyboardEvent);

    kbo.key = "D";
    component.gridCommandKeyPressed(kbo as KeyboardEvent);
    kbo.key = "Z";
    component.gridCommandKeyPressed(kbo as KeyboardEvent);
    kbo.key = "Y";
    component.gridCommandKeyPressed(kbo as KeyboardEvent);
    kbo.key = KeyboardEventKey.F2;
    component.gridCommandKeyPressed(kbo as KeyboardEvent);

    component.gridClipboardChanged();    
    
    component.onToolbarButton("refresh");
    component.onToolbarButton("delete");
    component.onToolbarButton("cut");
    component.onToolbarButton("copy");
    component.onToolbarButton("paste");
    component.onToolbarButton("undo");
    component.onToolbarButton("redo");
    component.onToolbarButton("print");
    component.onToolbarButton("export");

  });

  it("should coverage", () => {
    const labEqRateTableMemberRow  = new LabEqRateTableMemberRow (new LabEqRateTableMemberDto(), new LabEqTradeDto());
    labEqRateTableMemberRow.id = labEqRateTableMemberRow.id + "1";
    labEqRateTableMemberRow.code = "dummy";
    labEqRateTableMemberRow.name = "dummy";    
    let count = labEqRateTableMemberRow.userRates.length;

    labEqRateTableMemberRow.getUserRate("test");

    const labEqRateTable  = new LabEqRateTable (new LabEqRateTableDto());
    count = labEqRateTable.memberCount;

    labEqRateTableMemberRow.fieldChangeAllowed("name", ChangeMethod.Edit);

    const menu = {selectedItem: new ContextMenuCommand("spreadsheetRowCell.ClipboardCopy", "Copy", new CommandRouter(), CellType.ColumnHeader)} as Menu;
    component.menuItemClicked(menu);
    menu.selectedItem.name = "spreadsheetRowCell.ClipboardCut";
    menu.selectedItem.caption = "Cut";
    component.menuItemClicked(menu);    

    component.writeUserSettings();
    expect(component.displayingDeletedRateTablePanel).toBeFalsy();
    
    component.trackableChangeHappened(undefined);
    component.trackableChangeHappened({} as TrackableChange);
    
    expect(component.uiContext).toBeTruthy();
    expect(component.gridOptionsModalStyle).toBeTruthy();
    component.itemFieldChanged("1", "hello", ChangeMethod.Edit);
    component.updateToolbarButtonTooltips(new ViewSelection(0, 0));

    component.canDeactivate();
    component.onFocus(new FocusEvent("focus"));

    component.changeHistorySelectionChanged(undefined);

    component.showSnackbar("hello", SnackbarEntryActionType.None)

    expect(component.showSidePanel).toBeTruthy();

    component.gridRowHeaderClicked(false);
    const functors = component.printExportFunctors;
    expect(functors).toBeFalsy();
  });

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

  it("should selectPanelTooblarItem", () => {
    
    // side panel might not exist yet due to angular setup delays
    if ( ! component.sidePanel)
      component.sidePanel = new SidePanelComponent();

    component.sidePanel.isVisible = true;

    component.selectPanelTooblarItem(PtbItemNames.Info);
    expect(component.selectedPanelToolbarName).toBe(PtbItemNames.Info);
    expect(component.activeSidePanelIsInfo).toBe(true);
    expect(component.activeSidePanelIsTradePieceList).toBe(false);
    component.onPanelTooblarItem(PtbItemNames.TradePieceList);
    component.selectPanelTooblarItem(PtbItemNames.TradePieceList);
    expect(component.activeSidePanelIsTradePieceList).toBe(true);
    component.showInfoPanel();
    expect(component.activeSidePanelIsInfo).toBe(true);
    component.updatePanelToolbarTexts();
  });

  it("should changeRateTableName", () => {
    component.rateTableNameLogic.value = "  new name";
    component.changeRateTableName();
    expect(component.labEqRateTable.name).toBe("new name");
    component.allLabEqRateTables = [new LabEqRateTableDto(), new LabEqRateTableDto()];
    component.allLabEqRateTables[0].name = "new name";
    component.allLabEqRateTables[0].id = component.labEqRateTable.id;
    component.allLabEqRateTables[1].name = "1st";
    component.allLabEqRateTables[1].id = "12345";

    component.rateTableNameLogic.value = "1st";
    component.changeRateTableName();
    component.beginEditRateTableName();

  });

  it("should onTradeChecked", () => {
    const check = new TradePieceListCheckBoxChange("2", true);
    
    component.onTradeChecked(check);
    
    check.id = "-1";
    component.onTradeChecked(check);

    check.id = TradePieceListSidePanelComponent.allCheckBoxId;
    component.onTradeChecked(check);
  });  
});