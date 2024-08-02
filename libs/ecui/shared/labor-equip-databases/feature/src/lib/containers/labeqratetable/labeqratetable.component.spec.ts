import { CellType } from "@grapecity/wijmo.grid";
import { Menu } from "@grapecity/wijmo.input";
import { waitForAsync, ComponentFixture, TestBed, tick, fakeAsync } from "@angular/core/testing";
import { BaseRateColumnRow, LabEqRateTableComponent, PtbItemNames, UserRateColumnRow } from "./labeqratetable.component";
//import { LabEqRateTableRowComponent } from "../../components/labeqdbrow/labeqdb-row.component";
import { RouterTestingModule } from "@angular/router/testing";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { Store } from "@ngrx/store";
import { of } from "rxjs";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, /*, LabEqRateTableService, LabEqRateTablesFacade*/ 
LabEqDbsFacade,
LabEqType,
BaseRateColumn,
UserRateColumn,
MockLabEqDbDto,
LabEqDbsFacadeStub,
MemberBaseRate,
MemberUserRate} from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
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
  ViewInfo,
  SidePanelComponent,
  ContextMenuCommand,
  CommandRouter,
  SnackbarEntryActionType,
  SpreadsheetRowCellCommandNames,
  SpreadsheetComponent,
  CommandInfo,
  UiCommonModule,
  TextInputLogic,
  SnackbarEntryMessageType,
  TitleBarService,
  ViewRow,
  ViewColumnInfo,
  ViewTableRowsChangedReason
} from "@hcworkspace/ecui/ui-common";
import { ChangeMethod, ColumnInfo, DataType, TrackableChange, TrackableChangeUpdate, UtilsCommonModule } from "@hcworkspace/ecui/utils-common";
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import {
  TradePieceListCheckBox,
  TradePieceListCheckBoxChange, TradePieceListSidePanelComponent,
} from '../tradepiecelist-sidepanel/tradepiecelist-sidepanel.component';
import { WjContextMenu, WjMenu } from '@grapecity/wijmo.angular2.input';
import { WjFlexGrid, WjFlexGridCellTemplate, WjFlexGridColumn } from '@grapecity/wijmo.angular2.grid';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';
import { StateService } from 'libs/ecui/shared/components/src/application-services/state.service';
import { LabEqRateTable, LabEqRateTableMemberRow } from './labeqratetable-viewrec-manager';
import { ViewSelection } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-selection';
import { SpreadsheetClipboard } from 'libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard';
import { LabEqBaseRateColumnRowComponent } from "../../components/base-rate-column-row/base-rate-column-row.component";
import { LabEqUserRateColumnRowComponent } from "../../components/user-rate-column-row/user-rate-column-row.component";
import { 
  MockLabEqRateTableDto,
  MockLabEqTradeDto,
  MockLabEqRateTableMemberDto,
  LabEqUserRateColumnType,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqService } from "../../utils/labeq-service";
import { FeatureFlagsApi } from "@hcworkspace/shared/feature-flags/api";

describe(LabEqRateTableComponent.name, () => {
  let component: LabEqRateTableComponent;
  let fixture: ComponentFixture<LabEqRateTableComponent>;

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

    const labeqServiceStub = {
      get isCreateRateTableClicked$() {return of(true)}
    }
    
    await TestBed.configureTestingModule({
      declarations: [
        LabEqRateTableComponent, 
        TradePieceListSidePanelComponent, 
        LabEqBaseRateColumnRowComponent, 
        LabEqUserRateColumnRowComponent, 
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
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: Store },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        LabEqDbsFacadeStub.provide(),
        { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: "http://localhost:49792/labeqdbs" } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: LabEqService, useFactory: () => labeqServiceStub}
      ],
    })
      .compileComponents();
  });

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

    component.allLabEqRateTableDtos = allLabEqRateTableDtos;
    // component.matchcase = false;
    // component.matchwholeword = false;

    component.labEqRateTable = new LabEqRateTable(allLabEqRateTableDtos[0], "", LabEqType.Labor);
    component.viewInfo = new ViewInfo('', '', '', undefined, []);
    const titleBarService = TestBed.inject(TitleBarService);
    spyOnProperty(titleBarService, "selectedId$").and.returnValue(of(undefined));
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
  
  it("should parseRateTableIdFromRouter", () => {
    const idAndType = component.parseRateTableFromUrl("/labor/ratetable/123")
    expect(idAndType.rateTableId).toBe("123");
    expect(idAndType.labEqType).toBe(LabEqType.Labor);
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
    expect(items.length).toBe(4);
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

  it("should open info panel by default on opening a rate table while creation",()=>{
    component.sidePanel = new SidePanelComponent();
    const focusSpy = spyOn(component["focusHelper"],"requestFocusAndSelectOnId");

    component.ngAfterViewInit();
    expect(component.sidePanel.isVisible).toBeTruthy();
    expect(focusSpy).toHaveBeenCalled();
  })

  it('should loadRateTableData', () => {
    const dbs = MockLabEqDbDto.getMockDbs();
    const trades = MockLabEqTradeDto.getMockTrades();
    const tbls = MockLabEqRateTableDto.getMockRateTables();
    const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
    component.loadRateTableData(tbls[0], dbs[0], tbls, mem, trades);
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
    let count = labEqRateTableMemberRow.memberUserRates.length;

    labEqRateTableMemberRow.getUserRate("test");

    const labEqRateTable  = new LabEqRateTable (new LabEqRateTableDto(), "", LabEqType.Labor);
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

    component.showSnackbar("hello", SnackbarEntryMessageType.Success, SnackbarEntryActionType.None)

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

    component.onPanelTooblarItem(PtbItemNames.BaseRates);
    component.selectPanelTooblarItem(PtbItemNames.BaseRates);
    expect(component.activeSidePanelIsBaseRate).toBe(true);

    component.onPanelTooblarItem(PtbItemNames.UserRates);
    component.selectPanelTooblarItem(PtbItemNames.UserRates);
    expect(component.activeSidePanelIsUserRate).toBe(true);

    component.showInfoPanel();
    expect(component.activeSidePanelIsInfo).toBe(true);
    component.updatePanelToolbarTexts();
  });


  it("should onTradeChecked", () => {
    const dbs = MockLabEqDbDto.getMockDbs();
    const trades = MockLabEqTradeDto.getMockTrades();
    const tbls = MockLabEqRateTableDto.getMockRateTables();
    const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
    component.loadRateTableData(tbls[0], dbs[0], tbls, mem, trades);
    expect(component.labEqRateTable).toBeDefined();
    expect(component.labEqRateTable.memberRows[1].hidden).toBe(true);

    component.includeSelectAllOption = {id: 'alltrades', code: undefined, isChecked: true, name: 'alltrades'};
    component.tradeCheckboxes = trades.map(trade => new TradePieceListCheckBox(trade));
    component.tradeCheckboxes[0].isChecked = true;
    component.tradeCheckboxes.push(component.includeSelectAllOption);
    component.onTradeChecked(component.tradeCheckboxes);
    expect(component.labEqRateTable.memberRows[0].hidden).toBe(false);
    expect(component.labEqRateTable.memberRows[1].hidden).toBe(true);
    expect(component.labEqRateTable.memberRows[2].hidden).toBe(true);

    let index = component.tradeCheckboxes.indexOf(component.includeSelectAllOption);
    component.tradeCheckboxes[index].isChecked = false;
    component.onTradeChecked(component.tradeCheckboxes);
    expect(component.labEqRateTable.memberRows[1].hidden).toBe(true);
    expect(component.labEqRateTable.memberRows[2].hidden).toBe(true);
    expect(component.labEqRateTable.memberRows[3].hidden).toBe(true);
  });  

  xit("should deleteBaseRateColumnRow", () => {
    let ur = new UserRateColumn();
    ur.id = '123';
    ur.name = 'name';
    ur.sumTo = ['test id'];
    ur.applyTo = 'ur1';
    ur.valueType = 'Percent';
    let userRateColumn = new UserRateColumnRow(ur);
    component.userRateColumnRows.push(userRateColumn);
    let rtDto = new LabEqRateTableDto();
    rtDto.userRateColumns = [ur];
    let baseRateColumn = new BaseRateColumn();
    baseRateColumn.id = 'test id';
    baseRateColumn.name = 'test id';
    let brRow = new BaseRateColumnRow(baseRateColumn);
    component.baseRateColumnRows.push(brRow);
    rtDto.baseRateColumns = [baseRateColumn];
    component.labEqRateTable = new LabEqRateTable(rtDto, "", LabEqType.Labor);
    component.addBaseRateColumn();
    component.deleteBaseRateColumnRow({row: component.baseRateColumnRows[0]});
  }); 

  it("should addBaseRateColumn", () => {
    component.addBaseRateColumn();
    expect(component.labEqRateTable.baseRateColumns.length).toBe(1);
   // component.changeBaseRateColumnName(component.baseRateColumnRows[0]);

  });    

  it("should updateBaseRateColumnRow", () => {
    let br = new BaseRateColumn();
    br.id = '123';
    component.baseRateColumnRows.push(new BaseRateColumnRow(br));
    component.baseRateColumnRows[0].nameLogic = new TextInputLogic();
    component.baseRateColumnRows[0].nameLogic.value = "hello";
    component.updateBaseRateColumnRow({row: component.baseRateColumnRows[0], fieldName: 'name', oldValue: 'name1'});
    component.changeBaseRateColumnName(component.baseRateColumnRows[0], 'name1' );
    expect(component.baseRateColumnRows[0].name).toBe("hello");

    let ur = new UserRateColumn();
    ur.name = "URC";
    ur.id = "456";
    ur.valueType = 'percent';
    ur.applyTo = '';
    ur.sumTo = ['']
    component.userRateColumnRows.push(new UserRateColumnRow(ur));
    component.baseRateColumnRows[0].nameLogic.value = "URC";
    component.changeBaseRateColumnName(component.baseRateColumnRows[0], 'name1');
    expect(component.baseRateColumnRows[0].nameLogic.hasError).toBe(true);
  });

  it("should addUserRateColumn", () => {
    let br = new BaseRateColumn();
    br.id = '123';
    br.name = 'name';
    component.baseRateColumnRows.push(new BaseRateColumnRow(br));

    let ur = new UserRateColumn();
    ur.name = "URC";
    ur.id = "456";
    ur.valueType = 'percent';
    ur.applyTo = '';
    ur.sumTo = ['']
    component.userRateColumnRows.push(new UserRateColumnRow(ur));
    component.userRateColumnRows[0].userRateColumn = ur;
    component.userRateColumnRows[0].nameLogic = new TextInputLogic();
    component.userRateColumnRows[0].nameLogic.value = "name";
    component.changeUserRateColumnName(component.userRateColumnRows[0], 'name1');
    expect(component.userRateColumnRows[0].nameLogic.hasError).toBe(true);
  });    

  it("should updateUserRateColumnRow", () => {
    let br = new UserRateColumn();
    component.userRateColumnRows.push(new UserRateColumnRow(br));
    component.userRateColumnRows[0].nameLogic = new TextInputLogic();
    component.userRateColumnRows[0].nameLogic.value = "hello";
    component.userRateColumnRows[0].nameLogic.errorCode = "nameAlreadyExists2";
    component.updateUserRateColumnRow({row: component.userRateColumnRows[0], fieldName: 'name'});
    const viewStateUpdateColumnsSpy = spyOn(component.viewState, 'updateColumns');
    component.changeUserRateColumnName(component.userRateColumnRows[0], 'name');
    expect(component.userRateColumnRows[0].name).toBe("hello");
    expect(component.userRateColumnRows[0].isExpanded).toBe(false);
    expect(component.userRateColumnRows[0].nameLogic.errorCode).toBe('');
    expect(viewStateUpdateColumnsSpy).toHaveBeenCalled()


    // let ur = new UserRateColumn();
    // ur.id = '123';
    // ur.name = 'name';
    // ur.sumTo = ['test id'];
    // ur.applyTo = 'ur1';
    // ur.valueType = 'Percent';
    // let userRateColumn = new UserRateColumnRow(ur);
    // component.userRateColumnRows.push(userRateColumn);
    // let rtDto = new LabEqRateTableDto();
    // rtDto.userRateColumns = [br, ur];
    // let baseRateColumn = new BaseRateColumn();
    // baseRateColumn.id = 'test id';
    // baseRateColumn.name = 'test id';
    // rtDto.baseRateColumns = [baseRateColumn];
    // component.labEqRateTable = new LabEqRateTable(rtDto, "", LabEqType.Labor);
    // component.updateUserRateColumnRow({row: component.userRateColumnRows[1], fieldName: 'applyTo'});
    // expect(component.labEqRateTable.labEqRateTableDto.userRateColumns[1].applyTo).toEqual('ur1');

    // component.updateUserRateColumnRow({row: component.userRateColumnRows[1], fieldName: 'valueType'});
    // expect(component.labEqRateTable.labEqRateTableDto.userRateColumns[1].valueType).toEqual('Percent');

    // component.updateUserRateColumnRow({row: component.userRateColumnRows[1], fieldName: 'sumTo'});
    // expect(component.labEqRateTable.labEqRateTableDto.userRateColumns[1].sumTo).toEqual(['test id']);
  });

  xit("should deleteUserRateColumnRow", () => {
    component.addUserRateColumn();
    component.deleteUserRateColumnRow({row: component.userRateColumnRows[0]});
  }); 

  it("should coverage", () => {
   
    component.confirmModalOk();
    component.confirmModalCancel();
    component.closeTableModal({});
   
    let url = component.composeRateTableUrl("1", LabEqType.Labor);

    let brRow = new BaseRateColumnRow(new BaseRateColumn()); 
    let urRow = new UserRateColumnRow(new UserRateColumn()); 

    brRow.validateNameKey();
    brRow.validateNameBlur();
    brRow.id = '123';
    brRow.name = "hello " + brRow.name;
    let label= brRow.label;

    urRow.validateNameBlur();
    urRow.validateNameKey();
    urRow.id = 'test id';
    urRow.name = "hello " + urRow.name;
    urRow.value = urRow.value + 1;
    urRow.isPercent = ! urRow.isPercent;
  });  

  it('should add column ids to member user rates and cutom rates for new member', () => {
    const dbs = MockLabEqDbDto.getMockDbs();
    const trades = MockLabEqTradeDto.getMockTrades();
    const tbls = MockLabEqRateTableDto.getMockRateTables();
    const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
    component.loadRateTableData(tbls[0], dbs[0], tbls, mem, trades);
    expect(component.labEqRateTable).toBeDefined();
    expect(component.labEqRateTable.baseRateColumns.length).toBe(2);
    expect(component.labEqRateTable.baseRateColumns.length).toBe(2);

    component.baseRateColumnRows = [new BaseRateColumnRow(tbls[0].baseRateColumns[0]), new BaseRateColumnRow(tbls[0].baseRateColumns[1])];
    component.userRateColumnRows = [new UserRateColumnRow(tbls[0].userRateColumns[0]), new UserRateColumnRow(tbls[0].userRateColumns[1])];
    let memberDto = new LabEqRateTableMemberDto();
    memberDto.rateTableId = tbls[0].id;
    let member = new LabEqRateTableMemberRow(memberDto, trades[0]);
    member.memberDto.memberBaseRates[0] = new MemberBaseRate();
    member.memberDto.memberBaseRates[0].baseRate = 10;
    member.memberDto.memberBaseRates[0].baseRateColumnId = tbls[0].baseRateColumns[0].id;
    member.memberDto.memberBaseRates[1] = new MemberBaseRate();
    member.memberDto.memberBaseRates[1].baseRate = 0;

    member.memberDto.memberUserRates[0] = new MemberUserRate();
    member.memberDto.memberUserRates[0].amount = 10;
    member.memberDto.memberUserRates[0].value = 100;
    member.memberDto.memberUserRates[0].userRateColumnId = tbls[0].userRateColumns[1].id;

    component.addBaseRateAndCustomRateColumnId(member);
    expect(memberDto.memberBaseRates[0].baseRate).toEqual(10);
    expect(memberDto.memberBaseRates.length).toBe(2);
    expect(memberDto.memberUserRates.length).toBe(2);
    expect(member.memberDto.memberBaseRates[1].baseRateColumnId).toEqual(tbls[0].baseRateColumns[1].id)
  });
   
  it('should add ratetable column ids to member user rates and cutom rates', () => {
    const trades = MockLabEqTradeDto.getMockTrades();
    const tbls = MockLabEqRateTableDto.getMockRateTables();
    component.baseRateColumnRows = [new BaseRateColumnRow(tbls[0].baseRateColumns[0]), new BaseRateColumnRow(tbls[0].baseRateColumns[1])];
    component.userRateColumnRows = [new UserRateColumnRow(tbls[0].userRateColumns[0]), new UserRateColumnRow(tbls[0].userRateColumns[1])];
    let memberDto = new LabEqRateTableMemberDto();
    let member = new LabEqRateTableMemberRow(memberDto, trades[0]);
    member.memberDto.memberUserRates[0] = new MemberUserRate();
    member.memberDto.memberUserRates[0].amount = 10;
    component.addBaseRateAndCustomRateColumnId(member);
    expect(memberDto.memberUserRates[0].amount).toEqual(10);
    expect(memberDto.memberBaseRates.length).toBe(2);
    expect(memberDto.memberUserRates.length).toBe(2);

    member.memberDto.memberUserRates[1] = new MemberUserRate();
    member.memberDto.memberUserRates[1].value = 10;
    component.addBaseRateAndCustomRateColumnId(member);
    expect(memberDto.memberUserRates[1].value).toEqual(10);
    expect(memberDto.memberBaseRates.length).toBe(2);
    expect(memberDto.memberUserRates.length).toBe(2);
  });

  it('should update %rate in memberUserRate value field',() => {
    const dbs = MockLabEqDbDto.getMockDbs();
    const trades = MockLabEqTradeDto.getMockTrades();
    const tbls = MockLabEqRateTableDto.getMockRateTables();
    const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
    component.loadRateTableData(tbls[0], dbs[0], tbls, mem, trades);
    let memberDto = new LabEqRateTableMemberDto();
    memberDto.hidden = false;
    memberDto.memberBaseRates = [];
    memberDto.memberUserRates = [];
    memberDto.databaseId = dbs[0].id;
    memberDto.rateTableId = tbls[0].id;
    memberDto.hidden = false;  
    memberDto.id = 'rtm5';
    let newMemberRow = new LabEqRateTableMemberRow(memberDto, trades[4]);
    newMemberRow.isNewItem = true;
    newMemberRow.databaseId = dbs[0].id;
    newMemberRow.rateTableId = tbls[0].id;
    newMemberRow.hidden = false;  
    newMemberRow.id = 'rtm5';

    newMemberRow.memberDto.memberBaseRates= mem[0].memberBaseRates;
    newMemberRow.memberDto.memberUserRates= mem[0].memberUserRates;
    component.selectedMemberRow = new ViewRow();
    component.selectedMemberRow.dataItem = newMemberRow;
    component.selectedMemberRow.dataItem.fieldDisplayName = 'User Rate 2';
    let fieldName= component.fieldName('fieldName', 1);
    let columnInfo: ColumnInfo = new ViewColumnInfo(fieldName, 'User Rate 2', DataType.Number);
    component.selectedRateColumn= columnInfo;
    component.valueAmountLogic = new TextInputLogic();
    component.valueAmountLogic.setInitialValue('1');
    component.valueAmountLogic.value = '10';
    component.changedValueOrAmount();
    expect(newMemberRow.memberDto.memberUserRates[0].value).toEqual(10);
    expect(newMemberRow.memberDto.memberUserRates[0].amount).toEqual(3);
  })
  
  xit('should call facade to add base rate column', () => {
    let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
    let addBaseRateSpy = spyOn(labEqDbsFacade, 'addBaseRate');

    component.addBaseRateColumn();

    const baseRateColumn = component.labEqRateTable.baseRateColumns[0];
    const expectedBaseRate = new BaseRateColumn();
    expectedBaseRate.id = baseRateColumn.id;
    expectedBaseRate.name = baseRateColumn.name;

    expect(addBaseRateSpy).toHaveBeenCalledWith(component.labEqRateTable.id, expectedBaseRate);
  });

  xit('should call facade to add user rate column', () => {
    let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
    let addUserRateSpy = spyOn(labEqDbsFacade, 'addUserRate');

    component.addUserRateColumn();

    const userRateColumn = component.labEqRateTable.userRateColumns[0];
    const expectedUserRate = new UserRateColumn();
    expectedUserRate.id = userRateColumn.id;
    expectedUserRate.name = userRateColumn.name;
    expectedUserRate.valueType = LabEqUserRateColumnType.Amount;
    expectedUserRate.sumTo = [];
    expectedUserRate.applyTo = '';

    expect(addUserRateSpy).toHaveBeenCalledWith(component.labEqRateTable.id, expectedUserRate);
  });

  xit('should call facade to remove base rate column', () => {
    let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
    let removeBaseRateSpy = spyOn(labEqDbsFacade, 'removeBaseRate');

    // Add Base rate column
    component.addBaseRateColumn();

    const baseRateColumn = component.labEqRateTable.baseRateColumns[0];
    const expectedBaseRate = new BaseRateColumn();
    expectedBaseRate.id = baseRateColumn.id;
    expectedBaseRate.name = baseRateColumn.name;

    // Delete Base rate column
    component.deleteBaseRateColumnRow({ row: component.baseRateColumnRows[0] });

    expect(removeBaseRateSpy).toHaveBeenCalledWith(component.labEqRateTable.id, expectedBaseRate);
  });

  xit('should call facade to remove user rate column', () => {
    let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
    let removeUserRateSpy = spyOn(labEqDbsFacade, 'removeUserRate');

    // Add User rate column
    component.addUserRateColumn();

    const userRateColumn = component.labEqRateTable.userRateColumns[0];
    const expectedUserRate = new UserRateColumn();
    expectedUserRate.id = userRateColumn.id;
    expectedUserRate.name = userRateColumn.name;
    expectedUserRate.valueType = LabEqUserRateColumnType.Amount;
    expectedUserRate.sumTo = [];
    expectedUserRate.applyTo = '';

    // Delete User rate column
    component.deleteUserRateColumnRow({ row: component.userRateColumnRows[0] });

    expect(removeUserRateSpy).toHaveBeenCalledWith(component.labEqRateTable.id, expectedUserRate);
  }); 

  it('should call facade to load rate table members by rate table id', () => {
    let labEqRateTableDto = new LabEqRateTableDto();
    labEqRateTableDto.id = '1';
    labEqRateTableDto.name = 'Test 1';

    let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
    spyOnProperty(labEqDbsFacade, 'getUpdatedRateTable$', 'get').and.returnValue(of(labEqRateTableDto))

    let loadAllRateTableMembersSpy = spyOn(labEqDbsFacade, 'loadAllRateTableMembers');

    fixture = TestBed.createComponent(LabEqRateTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(loadAllRateTableMembersSpy).toHaveBeenCalledWith(labEqRateTableDto.id);
  });

  it('should refresh grid', () => {
    const refreshGridSpy = spyOn(component.viewState, 'refreshGrid');
    component.refreshGrid();
    expect(refreshGridSpy).toHaveBeenCalledWith(ViewTableRowsChangedReason.refresh)
  });

  it("should change to respective RT via titlebar", fakeAsync(() => {
    const acquireAllDataSpy = spyOn(component, 'acquireAllData');
    const closeSidePanelSpy = spyOn(component, 'onCloseSidePanel');
    component.addBaseRateColumn();
    component.ngOnInit();
    tick(1000);
    expect(acquireAllDataSpy).toHaveBeenCalled();
    expect(closeSidePanelSpy).toHaveBeenCalled();
  }));

  it("should reload grid on switching rate table",()=>{
    const titleBarService = TestBed.inject(TitleBarService);
    titleBarService.selectTitleBarItem("1");
    expect(component.rateTableIsLoading).toBeTruthy();
  })
  it("should clear errorcode when there is no duplicate", () => {
    component.addBaseRateColumn();
    component.baseRateColumnRows[0].name = 'name';
    component.baseRateColumnRows[0].nameLogic.errorCode = 'nameAlreadyExists2';
    const updateColumnsSpy = spyOn(component, 'updateColumns');
    const viewStateUpdateColumnsSpy = spyOn(component.viewState, 'updateColumns');
    component.changeBaseRateColumnName(component.baseRateColumnRows[0],'name');
    expect(component.baseRateColumnRows[0].nameLogic.errorCode).toBe('');
    expect(updateColumnsSpy).toHaveBeenCalled();
    expect(viewStateUpdateColumnsSpy).toHaveBeenCalled();

  });
  it("should check for case sensitive in baserate", () => {
    component.addBaseRateColumn();
    expect(component.baseRateColumnRows.length).toBe(component.labEqRateTable.baseRateColumns.length)
    component.baseRateColumnRows[0].name = 'name';
    let br = new BaseRateColumn();
    br.name = 'NAME'
    component.baseRateColumnRows.push(new BaseRateColumnRow(br));
    component.changeBaseRateColumnName(component.baseRateColumnRows[1],'name');
    expect(component.baseRateColumnRows[1].nameLogic.errorCode).toBe('nameAlreadyExists2');

  });
  it("should check for case sensitive in userrate", () => {
    let ur = new UserRateColumn();
    ur.name = 'NAME'
    component.userRateColumnRows.push(new UserRateColumnRow(ur));
    let ur1 = new UserRateColumn();
    ur1.name = 'name'
    component.userRateColumnRows.push(new UserRateColumnRow(ur1));
    component.changeUserRateColumnName(component.userRateColumnRows[1],'name');
    expect(component.userRateColumnRows[1].nameLogic.errorCode).toBe('nameAlreadyExists2');

  });
});
