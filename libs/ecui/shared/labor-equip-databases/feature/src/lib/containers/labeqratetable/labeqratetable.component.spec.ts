import { GridCellType } from "@hcworkspace/ecui/ui-common";
import { provideZoneChangeDetection } from '@angular/core';
import {
  ContextMenu,
  SpreadsheetRowCellCommandNames,
  SpreadsheetComponent,
  ContextMenuCommand,
  TwineSpreadsheetModule,
} from "@hcworkspace/ecui/shared/spreadsheet/feature";
import { ComponentFixture, TestBed, tick, fakeAsync } from "@angular/core/testing";
import { LabEqRateTableComponent, PtbItemNames } from "./labeqratetable.component";
import { BaseRateColumnRow } from "./base-rate-column-row";
import { UserRateColumnRow } from "./user-rate-column-row";
import { RouterTestingModule } from "@angular/router/testing";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { Store } from "@ngrx/store";
import { of } from "rxjs";
import { LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto,
  LabEqDbsFacade,
  LabEqType,
  BaseRateColumn,
  UserRateColumn,
  MockLabEqDbDto,
  MemberBaseRate,
  MemberUserRate} from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { LabEqDbsFacadeStub } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing";
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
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
  ViewInfo,
  SidePanelComponent,
  CommandRouter,
  SnackbarEntryActionType,
  CommandInfo,
  UiCommonModule,
  TextInputLogic,
  SnackbarEntryMessageType,
  TitleBarService,
  ViewRow,
  ViewColumnInfo,
  ViewTableRowsChangedReason
} from "@hcworkspace/ecui/ui-common";
import { TrackableChange, UtilsCommonModule } from "@hcworkspace/ecui/utils-common";
import { ChangeMethod, ColumnInfo, DataType, DataEntryMode } from "@hcworkspace/ecui/utils-common-model";
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import {
  TradePieceListSidePanelComponent,
} from '../tradepiecelist-sidepanel/tradepiecelist-sidepanel.component';
import { TradePieceListCheckBox } from '../tradepiecelist-sidepanel/trade-piece-list-check-box';
import { WjContextMenu, WjMenu } from '@mescius/wijmo.angular2.input';
import { WjFlexGrid, WjFlexGridCellTemplate, WjFlexGridColumn } from '@mescius/wijmo.angular2.grid';
import { FormatDatePipe } from '@hcworkspace/ecui/utils-common';
import { StateService } from '@hcworkspace/ecui/ui-common';
import { LabEqRateTable, LabEqRateTableMemberRow } from './lab-eq-rate-table';
import { ViewSelection } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetClipboard } from '@hcworkspace/ecui/ui-common';
import { LabEqBaseRateColumnRowComponent } from "../../components/base-rate-column-row/base-rate-column-row.component";
import { LabEqUserRateColumnRowComponent } from "../../components/user-rate-column-row/user-rate-column-row.component";
import {
  MockLabEqRateTableDto,
  MockLabEqTradeDto,
  MockLabEqRateTableMemberDto,
  LabEqUserRateColumnType,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ShowCustomColumnType } from './show-custom-column-type';
import { LabEqService } from "../../utils/labeq-service";

describe('LabEqRateTableComponent', () => {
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

    const labeqServiceStub = {
      get isCreateRateTableClicked$() {
        return of(true)
      }
    }

    await TestBed.configureTestingModule({
      declarations: [WjMenu,
        WjContextMenu,
        WjFlexGrid,
        WjFlexGridColumn,
        WjFlexGridCellTemplate,
      ],
      imports: [
        CustomCheckBoxComponent,
        TextInputComponent,
        IconButtonComponent,
        SpinnerComponent,
        PrimaryButtonComponent,
        SidePanelComponent,
        BsComponentModalComponent,
        FormatDatePipe,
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
        LabEqRateTableComponent,
        TradePieceListSidePanelComponent,
        LabEqBaseRateColumnRowComponent,
        LabEqUserRateColumnRowComponent
      ],
      providers: [
        { provide: Store },
        { provide: StateService, useFactory: () => stateServiceStub },
        LabEqDbsFacadeStub.provide(),
        { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: "http://localhost:49792/labeqdbs" } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: LabEqService, useFactory: () => labeqServiceStub },
        provideZoneChangeDetection()
      ],
    })
      .compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(LabEqRateTableComponent);
    component = fixture.componentInstance;
    component.viewState.noWaitForGrid = true;

    fixture.detectChanges();

    let allLabEqRateTableDtos: LabEqRateTableDto[] = [];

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
    jest.spyOn(titleBarService, "selectedId$", 'get').mockReturnValue(of(undefined));
    fixture.detectChanges();
  });


  describe('component creation', () => {
    it("should create the component when initialized", () => {
      expect(component).toBeTruthy();
    });
  });

  describe('parseRateTableFromUrl', () => {
    it("should parse rate table id and labor type when given a labor rate table URL", () => {
      const idAndType = component.parseRateTableFromUrl("/labor/ratetable/123")
      expect(idAndType.rateTableId).toBe("123");
      expect(idAndType.labEqType).toBe(LabEqType.Labor);
    });
  });

  describe('onOpenSidePanel', () => {
    it("should open and close the side panel when requested", () => {
      // sidepanel does not always get created in time for these tests
      if ( ! component.sidePanel) {
        component.sidePanel = new SidePanelComponent();
      }

      component.onOpenSidePanel();
      expect(component.sidePanel.isVisible).toBe(true);
      component.onCloseSidePanel();
      expect(component.sidePanel.isVisible).toBe(false);
    });
  });

  describe('createPanelToolbarItems', () => {
    it("should return all 4 panel toolbar items with correct names when called", () => {
      const items = component.createPanelToolbarItems();
      expect(items.length).toBe(4);
      expect(items.find(item => item.name == PtbItemNames.Info)).toBeTruthy();
      expect(items.find(item => item.name == PtbItemNames.TradePieceList)).toBeTruthy();
      expect(items.find(item => item.name == PtbItemNames.BaseRates)).toBeTruthy();
      expect(items.find(item => item.name == PtbItemNames.UserRates)).toBeTruthy();
    });
  });

  describe('ngAfterViewChecked', () => {
    it("should ngAfterViewChecked", () => { // COVERAGE_ONLY
      // const divElem = new HTMLElement();
      // const divref = new ElementRef(divElem);
      // component.gridDiv = divref;
      // component.ngAfterViewChecked();
      component.gridDiv = undefined;
      component.ngAfterViewChecked();
    });
  });

  describe('ngAfterViewInit', () => {
    it("should open info panel by default on opening a rate table while creation",()=>{
      component.sidePanel = new SidePanelComponent();
      const focusSpy = jest.spyOn(component["focusHelper"],"requestFocusAndSelectOnId");

      component.ngAfterViewInit();
      expect(component.sidePanel.isVisible).toBeTruthy();
      expect(focusSpy).toHaveBeenCalled();
    })
  });

  describe('loadRateTableData', () => {
    it('should loadRateTableData', () => { // COVERAGE_ONLY
      const dbs = MockLabEqDbDto.getMockDbs();
      const trades = MockLabEqTradeDto.getMockTrades();
      const tbls = MockLabEqRateTableDto.getMockRateTables();
      const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
      component.loadRateTableData(tbls[0], dbs[0], tbls, mem, trades);
    });
  });

  describe('ngOnDestroy', () => {
    it("should ngOnDestroy", () => { // COVERAGE_ONLY
      component.ngOnDestroy();

      // additional coverage (else coverage)
      component.unsubscribeAndClearSubscriptions();
    });
  });

  describe('spreadSheetSelectionChanged', () => {
    it("should spreadSheetSelectionChanged, spreadSheetClipboardChanged", () => { // COVERAGE_ONLY
      component.spreadSheetSelectionChanged();
      component.spreadSheetClipboardChanged();
    });
  });

  describe('gridCellClicked', () => {
    it("should gridCellClicked, gridCellDblClicked, gridRowHeaderDblClicked", () => { // COVERAGE_ONLY
      const event = { event: new MouseEvent("click"), rowIndex: 0, columnIndex: 0 };
      component.gridCellClicked(event);
      component.gridCellDblClicked(event);
      component.gridRowHeaderDblClicked(event);
    });

    it('should set isCellTabReadOnly to true when clicked column is Percent type with applyToEntireColumn true and nonzero value', () => {
      // Arrange
      const percentUrc = new UserRateColumn();
      percentUrc.id = 'urc-1';
      percentUrc.name = 'Percent Rate';
      percentUrc.valueType = LabEqUserRateColumnType.Percent;
      percentUrc.applyToEntireColumn = true;
      percentUrc.value = 10;
      component.userRateColumnRows = [new UserRateColumnRow(percentUrc)];

      const memberDataRow = new ViewRow();
      memberDataRow.dataItem = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
      const colInfo = new ViewColumnInfo('memberUserRates[0].value', 'Percent Rate', DataType.Number);

      jest.spyOn(component.viewState, 'getRowAtIndex').mockReturnValue(memberDataRow);
      jest.spyOn(component.viewState, 'getColumnAtIndex').mockReturnValue(colInfo);
      jest.spyOn(component.viewState, 'getSelection').mockReturnValue({ isSingleCell: false } as any);

      // Act
      component.gridCellClicked({ event: new MouseEvent('click'), rowIndex: 0, columnIndex: 0 });

      // Assert
      expect(component['isCellTabReadOnly']()).toBe(true);
    });

    it('should set isCellTabReadOnly to false when clicked column is Percent type with applyToEntireColumn true and value zero', () => {
      // Arrange
      const percentUrc = new UserRateColumn();
      percentUrc.id = 'urc-1';
      percentUrc.name = 'Percent Rate';
      percentUrc.valueType = LabEqUserRateColumnType.Percent;
      percentUrc.applyToEntireColumn = true;
      percentUrc.value = 0;
      component.userRateColumnRows = [new UserRateColumnRow(percentUrc)];

      const memberDataRow = new ViewRow();
      memberDataRow.dataItem = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
      const colInfo = new ViewColumnInfo('memberUserRates[0].value', 'Percent Rate', DataType.Number);

      jest.spyOn(component.viewState, 'getRowAtIndex').mockReturnValue(memberDataRow);
      jest.spyOn(component.viewState, 'getColumnAtIndex').mockReturnValue(colInfo);
      jest.spyOn(component.viewState, 'getSelection').mockReturnValue({ isSingleCell: false } as any);

      // Act
      component.gridCellClicked({ event: new MouseEvent('click'), rowIndex: 0, columnIndex: 0 });

      // Assert
      expect(component['isCellTabReadOnly']()).toBe(false);
    });

    it('should set isCellTabReadOnly to false when clicked column is Amount type', () => {
      // Arrange
      const amountUrc = new UserRateColumn();
      amountUrc.id = 'urc-2';
      amountUrc.name = 'Amount Rate';
      amountUrc.valueType = LabEqUserRateColumnType.Amount;
      amountUrc.applyToEntireColumn = true;
      amountUrc.value = 10;
      component.userRateColumnRows = [new UserRateColumnRow(amountUrc)];

      const memberDataRow = new ViewRow();
      memberDataRow.dataItem = new LabEqRateTableMemberRow(new LabEqRateTableMemberDto(), new LabEqTradeDto());
      const colInfo = new ViewColumnInfo('memberUserRates[0].amount', 'Amount Rate', DataType.Number);

      jest.spyOn(component.viewState, 'getRowAtIndex').mockReturnValue(memberDataRow);
      jest.spyOn(component.viewState, 'getColumnAtIndex').mockReturnValue(colInfo);
      jest.spyOn(component.viewState, 'getSelection').mockReturnValue({ isSingleCell: false } as any);

      // Act
      component.gridCellClicked({ event: new MouseEvent('click'), rowIndex: 0, columnIndex: 0 });

      // Assert
      expect(component['isCellTabReadOnly']()).toBe(false);
    });
  });

  describe('gridCommandKeyPressed', () => {
    it("should gridCommandKeyPressed, onToolbarButton", () => { // COVERAGE_ONLY
      // spreadsheet might not exist yet due to angular setup delays
      if ( ! component.spreadsheet) {
        component.spreadsheet = new SpreadsheetComponent(component.translation, new CommandRouter(), new CommandInfo(), new SpreadsheetClipboard(), undefined, undefined);
      }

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
  });

  describe('findTextOnKeyDown', () => {
    it('should findTextOnKeyDown', () => { // COVERAGE_ONLY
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

  describe('selectPanelTooblarItem', () => {
    it("should update selected panel and side panel visibility state when switching between panel items", () => {

      // side panel might not exist yet due to angular setup delays
      if ( ! component.sidePanel) {
        component.sidePanel = new SidePanelComponent();
      }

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
  });

  describe('onTradeChecked', () => {
    it("should update member row visibility and call facade when trades are checked or unchecked", () => {
      const dbs = MockLabEqDbDto.getMockDbs();
      const trades = MockLabEqTradeDto.getMockTrades();
      const tbls = MockLabEqRateTableDto.getMockRateTables();
      const mem = MockLabEqRateTableMemberDto.getMockRateTableMembers();
      component.loadRateTableData(tbls[0], dbs[0], tbls, mem, trades);
      expect(component.labEqRateTable).toBeDefined();
      expect(component.labEqRateTable.memberRows[1].hidden).toBe(true);

      const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      const updateRateTableMemberSpy = jest.spyOn(labEqDbsFacade, 'updateRateTableMember');

      component.includeSelectAllOption = {id: 'alltrades', code: undefined, isChecked: true, name: 'alltrades'};
      component.tradeCheckboxes = trades.map(trade => new TradePieceListCheckBox(trade));
      component.tradeCheckboxes[0].isChecked = true;
      component.tradeCheckboxes.push(component.includeSelectAllOption);
      component.onTradeChecked(component.tradeCheckboxes);
      expect(component.labEqRateTable.memberRows[0].hidden).toBe(false);
      expect(component.labEqRateTable.memberRows[1].hidden).toBe(true);
      expect(component.labEqRateTable.memberRows[2].hidden).toBe(true);
      expect(updateRateTableMemberSpy).toHaveBeenCalled();

      let index = component.tradeCheckboxes.indexOf(component.includeSelectAllOption);
      component.tradeCheckboxes[index].isChecked = false;
      component.onTradeChecked(component.tradeCheckboxes);
      expect(component.labEqRateTable.memberRows[1].hidden).toBe(true);
      expect(component.labEqRateTable.memberRows[2].hidden).toBe(true);
      expect(component.labEqRateTable.memberRows[3].hidden).toBe(true);
    });
  });

  describe('deleteBaseRateColumnRow', () => {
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

    xit('should call facade to remove base rate column', () => {
      let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      let removeBaseRateSpy = jest.spyOn(labEqDbsFacade, 'removeBaseRate');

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
  });

  describe('addBaseRateColumn', () => {
    it("should add a new base rate column to the rate table when called", () => {
      const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      const addBaseRateSpy = jest.spyOn(labEqDbsFacade, 'addBaseRate');
      const columnsChangedSpy = jest.spyOn(component.viewState, 'columnsChanged');

      component.addBaseRateColumn();

      expect(component.labEqRateTable.baseRateColumns.length).toBe(1);
      expect(component.baseRateColumnRows.length).toBe(1);
      expect(addBaseRateSpy).toHaveBeenCalledWith(component.labEqRateTable.id, component.labEqRateTable.baseRateColumns[0]);
      expect(columnsChangedSpy).toHaveBeenCalledWith(true);
    });

    xit('should call facade to add base rate column', () => {
      let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      let addBaseRateSpy = jest.spyOn(labEqDbsFacade, 'addBaseRate');

      component.addBaseRateColumn();

      const baseRateColumn = component.labEqRateTable.baseRateColumns[0];
      const expectedBaseRate = new BaseRateColumn();
      expectedBaseRate.id = baseRateColumn.id;
      expectedBaseRate.name = baseRateColumn.name;

      expect(addBaseRateSpy).toHaveBeenCalledWith(component.labEqRateTable.id, expectedBaseRate);
    });
  });

  describe('addUserRateColumn', () => {
    xit('should call facade to add user rate column', () => {
      let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      let addUserRateSpy = jest.spyOn(labEqDbsFacade, 'addUserRate');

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
  });

  describe('updateBaseRateColumnRow', () => {
    it("should update base rate column name and validate uniqueness when name changes", () => {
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
  });

  describe('updateUserRateColumnRow', () => {
    it("should update user rate column name and clear error state when name changes", () => {
      let br = new UserRateColumn();
      component.userRateColumnRows.push(new UserRateColumnRow(br));
      component.userRateColumnRows[0].nameLogic = new TextInputLogic();
      component.userRateColumnRows[0].nameLogic.value = "hello";
      component.userRateColumnRows[0].nameLogic.errorCode = "nameAlreadyExists2";
      component.updateUserRateColumnRow({row: component.userRateColumnRows[0], fieldName: 'name'});
      const viewStateUpdateColumnsSpy = jest.spyOn(component.viewState, 'updateColumns');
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

    it("should reinitialize columns when valueType changes", () => {
      const ur = new UserRateColumn();
      ur.id = 'urc-1';
      ur.name = 'Custom Rate';
      ur.valueType = LabEqUserRateColumnType.Percent;
      ur.sumTo = [];
      ur.applyTo = '';
      component.labEqRateTable.labEqRateTableDto.baseRateColumns = [];
      component.labEqRateTable.labEqRateTableDto.userRateColumns = [ur];
      component.userRateColumnRows = [new UserRateColumnRow(ur)];

      const initColsSpy = jest.spyOn(component, 'initializeColumnsFromRateTable');
      const columnsChangedSpy = jest.spyOn(component.viewState, 'columnsChanged');

      const row = component.userRateColumnRows[0];
      row.userRateColumn.valueType = LabEqUserRateColumnType.Amount;

      component.updateUserRateColumnRow({ row, fieldName: 'valueType' });

      expect(initColsSpy).toHaveBeenCalledWith(component.labEqRateTable);
      expect(columnsChangedSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('changeBaseRateColumnName', () => {
    it("should clear error code and update columns when base rate column name has no duplicate", () => {
      component.addBaseRateColumn();
      component.baseRateColumnRows[0].name = 'name';
      component.baseRateColumnRows[0].nameLogic.errorCode = 'nameAlreadyExists2';
      const updateColumnsSpy = jest.spyOn(component, 'updateColumns');
      const viewStateUpdateColumnsSpy = jest.spyOn(component.viewState, 'updateColumns');
      component.changeBaseRateColumnName(component.baseRateColumnRows[0],'name');
      expect(component.baseRateColumnRows[0].nameLogic.errorCode).toBe('');
      expect(updateColumnsSpy).toHaveBeenCalled();
      expect(viewStateUpdateColumnsSpy).toHaveBeenCalled();

    });
    it("should set duplicate error code when base rate column name matches existing name case-insensitively", () => {
      component.addBaseRateColumn();
      expect(component.baseRateColumnRows.length).toBe(component.labEqRateTable.baseRateColumns.length)
      component.baseRateColumnRows[0].name = 'name';
      let br = new BaseRateColumn();
      br.name = 'NAME'
      component.baseRateColumnRows.push(new BaseRateColumnRow(br));
      component.changeBaseRateColumnName(component.baseRateColumnRows[1],'name');
      expect(component.baseRateColumnRows[1].nameLogic.errorCode).toBe('nameAlreadyExists2');

    });
  });

  describe('changeUserRateColumnName', () => {
    it("should mark duplicate user rate names when changed", () => {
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

    it("should set duplicate error code when user rate column name matches existing name case-insensitively", () => {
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

  describe('deleteUserRateColumnRow', () => {
    xit("should deleteUserRateColumnRow", () => {
      component.addUserRateColumn();
      component.deleteUserRateColumnRow({row: component.userRateColumnRows[0]});
    });

    xit('should call facade to remove user rate column', () => {
      let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      let removeUserRateSpy = jest.spyOn(labEqDbsFacade, 'removeUserRate');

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
  });

  describe('addBaseRateAndCustomRateColumnId', () => {
    it('should add column ids to member user rates and custom rates when member has existing base rate column id', () => {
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

    it('should add rate table column ids to member user rates and custom rates when no existing column id', () => {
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
  });

  describe('changedValueOrAmount', () => {
    it('should update member user rate value field when percent rate is changed',() => {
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

      newMemberRow.memberDto.memberBaseRates = mem[0].memberBaseRates;
      newMemberRow.memberDto.memberUserRates = mem[0].memberUserRates;
      component.selectedMemberRow = new ViewRow();
      component.selectedMemberRow.dataItem = newMemberRow;
      component.selectedMemberRow.dataItem.fieldDisplayName = 'User Rate 2';
      let fieldName = component.fieldName('fieldName', 1);
      let columnInfo: ColumnInfo = new ViewColumnInfo(fieldName, 'User Rate 2', DataType.Number);
      component.selectedRateColumn = columnInfo;
      component.valueAmountLogic = new TextInputLogic();
      component.valueAmountLogic.setInitialValue('1');
      component.valueAmountLogic.value = '10';
      component.changedValueOrAmount();
      expect(newMemberRow.memberDto.memberUserRates[0].value).toEqual(10);
      expect(newMemberRow.memberDto.memberUserRates[0].amount).toEqual(3);
    })
  });

  describe('refreshGrid', () => {
    it('should refresh grid with refresh reason when called', () => {
      const refreshGridSpy = jest.spyOn(component.viewState, 'refreshGrid');
      component.refreshGrid();
      expect(refreshGridSpy).toHaveBeenCalledWith(ViewTableRowsChangedReason.refresh)
    });
  });

  describe('ngOnInit', () => {
    it('should call facade to load rate table members by rate table id', () => {
      let labEqRateTableDto = new LabEqRateTableDto();
      labEqRateTableDto.id = '1';
      labEqRateTableDto.name = 'Test 1';

      let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      jest.spyOn(labEqDbsFacade, 'getUpdatedRateTable$', 'get').mockReturnValue(of(labEqRateTableDto))

      let loadAllRateTableMembersSpy = jest.spyOn(labEqDbsFacade, 'loadAllRateTableMembers');

      fixture = TestBed.createComponent(LabEqRateTableComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(loadAllRateTableMembersSpy).toHaveBeenCalledWith(labEqRateTableDto.id);
    });

    xit("should call acquireAllData and close side panel when changing rate table via titlebar", fakeAsync(() => {
      const acquireAllDataSpy = jest.spyOn(component, 'acquireAllData');
      const closeSidePanelSpy = jest.spyOn(component, 'onCloseSidePanel');

      let rtDto = new LabEqRateTableDto();
      let baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'test id';
      baseRateColumn.name = 'test id';
      let brRow = new BaseRateColumnRow(baseRateColumn);
      component.baseRateColumnRows.push(brRow);
      rtDto.baseRateColumns = [baseRateColumn];
      component.labEqRateTable = new LabEqRateTable(rtDto, "", LabEqType.Labor);
      fixture.detectChanges();
      
      component.addBaseRateColumn();
      component.ngOnInit();
      tick(1000);
      expect(acquireAllDataSpy).toHaveBeenCalled();
      expect(closeSidePanelSpy).toHaveBeenCalled();
    }));

    it("should set rateTableIsLoading to true when selecting a rate table from titlebar", ()=>{
      const titleBarService = TestBed.inject(TitleBarService);
      titleBarService.selectTitleBarItem("1");
      expect(component.rateTableIsLoading).toBeTruthy();
    })
  });

  describe('general', () => {
    it("should call menu, display, and utility methods for coverage", () => { // COVERAGE_ONLY
      const labEqRateTableMemberRow = new LabEqRateTableMemberRow (new LabEqRateTableMemberDto(), new LabEqTradeDto());
      labEqRateTableMemberRow.id = labEqRateTableMemberRow.id + "1";
      labEqRateTableMemberRow.code = "dummy";
      labEqRateTableMemberRow.name = "dummy";
      let count = labEqRateTableMemberRow.memberUserRates.length;

      labEqRateTableMemberRow.getUserRate("test");

      const labEqRateTable = new LabEqRateTable (new LabEqRateTableDto(), "", LabEqType.Labor);
      count = labEqRateTable.memberCount;

      labEqRateTableMemberRow.fieldChangeAllowed("name", ChangeMethod.Edit);

      const menu = {selectedItem: new ContextMenuCommand("spreadsheetRowCell.ClipboardCopy", "Copy", new CommandRouter(), GridCellType.ColumnHeader)} as ContextMenu;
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

    it("should call modal and column row methods for coverage", () => { // COVERAGE_ONLY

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
      let label = brRow.label;

      urRow.validateNameBlur();
      urRow.validateNameKey();
      urRow.id = 'test id';
      urRow.name = "hello " + urRow.name;
      urRow.value = urRow.value + 1;
      urRow.isPercent = ! urRow.isPercent;
    });
  });

  describe('createUserRateColumnInfo', () => {
    it('should always bind memberUserRates[n].value for Percent-type column regardless of showPercentColumnsAs signal', () => {
      // Arrange
      const percentColumn = new UserRateColumn();
      percentColumn.id = 'pc-1';
      percentColumn.name = 'Percent Col';
      percentColumn.valueType = LabEqUserRateColumnType.Percent;
      component['showPercentColumnsAs'].set(ShowCustomColumnType.Amount);

      // Act
      const colInfo = component.createUserRateColumnInfo(0, 'Percent Col', percentColumn);

      // Assert
      expect(colInfo.fieldName).toBe('memberUserRates[0].value');
    });

    it('should set nonEditable to true and DataEntryMode.None when applyToEntireColumn is true and value is nonzero', () => {
      // Arrange
      const percentColumn = new UserRateColumn();
      percentColumn.id = 'pc-1';
      percentColumn.name = 'Percent Col';
      percentColumn.valueType = LabEqUserRateColumnType.Percent;
      percentColumn.applyToEntireColumn = true;
      percentColumn.value = 10;

      // Act
      const colInfo = component.createUserRateColumnInfo(0, 'Percent Col', percentColumn);

      // Assert
      expect(colInfo.nonEditable).toBe(true);
      expect(colInfo.dataEntryMode).toBe(DataEntryMode.None);
    });

    it('should set nonEditable to false and DataEntryMode.TextInput when applyToEntireColumn is true and value is zero', () => {
      // Arrange
      const percentColumn = new UserRateColumn();
      percentColumn.id = 'pc-1';
      percentColumn.name = 'Percent Col';
      percentColumn.valueType = LabEqUserRateColumnType.Percent;
      percentColumn.applyToEntireColumn = true;
      percentColumn.value = 0;

      // Act
      const colInfo = component.createUserRateColumnInfo(0, 'Percent Col', percentColumn);

      // Assert
      expect(colInfo.nonEditable).toBe(false);
      expect(colInfo.dataEntryMode).toBe(DataEntryMode.TextInput);
    });

    it('should set nonEditable to false and DataEntryMode.TextInput when applyToEntireColumn is false', () => {
      // Arrange
      const percentColumn = new UserRateColumn();
      percentColumn.id = 'pc-1';
      percentColumn.name = 'Percent Col';
      percentColumn.valueType = LabEqUserRateColumnType.Percent;
      percentColumn.applyToEntireColumn = false;
      percentColumn.value = 10;

      // Act
      const colInfo = component.createUserRateColumnInfo(0, 'Percent Col', percentColumn);

      // Assert
      expect(colInfo.nonEditable).toBe(false);
      expect(colInfo.dataEntryMode).toBe(DataEntryMode.TextInput);
    });
  });

  describe('onShowPercentColumnsAsChanged', () => {
    it('should default showPercentColumnsAs signal to percent', () => {
      expect(component['showPercentColumnsAs']()).toBe(ShowCustomColumnType.Percent);
    });

    it('should not throw when labEqRateTable is null', () => {
      component.labEqRateTable = null as unknown as LabEqRateTable;
      expect(() => component['onShowPercentColumnsAsChanged']('amount')).not.toThrow();
    });

    it('should set signal to amount and trigger grid refresh when called with amount', () => {
      const columnsChangedSpy = jest.spyOn(component.viewState, 'columnsChanged');
      const initColsSpy = jest.spyOn(component, 'initializeColumnsFromRateTable');
      component.labEqRateTable.baseRateColumns = [];
      component.labEqRateTable.userRateColumns = [];

      component['onShowPercentColumnsAsChanged']('amount');

      expect(component['showPercentColumnsAs']()).toBe(ShowCustomColumnType.Amount);
      expect(component.viewRecManager.showCustomColumnType).toBe(ShowCustomColumnType.Amount);
      expect(initColsSpy).toHaveBeenCalledWith(component.labEqRateTable);
      expect(columnsChangedSpy).toHaveBeenCalledWith(true);
    });

    it('should restore signal to percent and trigger grid refresh when called with percent', () => {
      const columnsChangedSpy = jest.spyOn(component.viewState, 'columnsChanged');
      const initColsSpy = jest.spyOn(component, 'initializeColumnsFromRateTable');
      component.labEqRateTable.baseRateColumns = [];
      component.labEqRateTable.userRateColumns = [];
      component['showPercentColumnsAs'].set(ShowCustomColumnType.Amount);

      component['onShowPercentColumnsAsChanged']('percent');

      expect(component['showPercentColumnsAs']()).toBe(ShowCustomColumnType.Percent);
      expect(initColsSpy).toHaveBeenCalledWith(component.labEqRateTable);
      expect(columnsChangedSpy).toHaveBeenCalledWith(true);
    });

    it('should bind memberUserRates[n].value for a Percent column when signal is percent', () => {
      const percentColumn = new UserRateColumn();
      percentColumn.id = 'pc-1';
      percentColumn.name = 'Percent Col';
      percentColumn.valueType = LabEqUserRateColumnType.Percent;
      component['showPercentColumnsAs'].set(ShowCustomColumnType.Percent);

      const colInfo = component.createUserRateColumnInfo(0, 'Percent Col', percentColumn);

      expect(colInfo.fieldName).toBe('memberUserRates[0].value');
      expect(colInfo.format).toBe('N2');
    });

    it('should always bind memberUserRates[n].value for a Percent column regardless of signal', () => {
      const percentColumn = new UserRateColumn();
      percentColumn.id = 'pc-1';
      percentColumn.name = 'Percent Col';
      percentColumn.valueType = LabEqUserRateColumnType.Percent;
      component['showPercentColumnsAs'].set(ShowCustomColumnType.Amount);

      const colInfo = component.createUserRateColumnInfo(0, 'Percent Col', percentColumn);

      expect(colInfo.fieldName).toBe('memberUserRates[0].value');
    });

    it('should bind memberUserRates[n].value for an Amount column when signal is percent and memberUserRates[n].amount when signal is amount', () => {
      const amountColumn = new UserRateColumn();
      amountColumn.id = 'ac-1';
      amountColumn.name = 'Amount Col';
      amountColumn.valueType = LabEqUserRateColumnType.Amount;

      component['showPercentColumnsAs'].set(ShowCustomColumnType.Percent);
      const colInfoPercent = component.createUserRateColumnInfo(1, 'Amount Col', amountColumn);
      expect(colInfoPercent.fieldName).toBe('memberUserRates[1].value');

      component['showPercentColumnsAs'].set(ShowCustomColumnType.Amount);
      const colInfoAmount = component.createUserRateColumnInfo(1, 'Amount Col', amountColumn);
      expect(colInfoAmount.fieldName).toBe('memberUserRates[1].amount');
    });
  });

});
