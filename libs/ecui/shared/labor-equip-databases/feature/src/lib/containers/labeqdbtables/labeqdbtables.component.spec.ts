import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { LabEqDbTablesComponent, LabEqDbTableDefinition, TableId } from './labeqdbtables.component';
import { LabEqDbRowComponent } from '../../components/labeqdbrow/labeqdb-row.component';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqRateTableDto, LabEqTradeDto, LabEqType, MockLabEqRateTableDto, MockLabEqTradeDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import {  MoreKeys, SnackbarService, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { nameof, TrackableChangeUpdate, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { NavigationFacade } from '@hcworkspace/shared/application/shell/data-access';
import { TypeId } from '@hcworkspace/ecui/shared/estimates/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LabEqTableRowComponent } from '../../components/labeqtable-row/labeqtable-row.component';
import { LabEqRateTableComponent } from '../labeqratetable/labeqratetable.component';
import { LabEqItemRow } from "../../models/labeqitemrow";
import { UserAppSettingManager, UserAppSettingsLabEqDb } from "@hcworkspace/ecui/shared/components";
import { JsonPatch } from "@hcworkspace/ecui/twine-persist";
import { Component, Input } from "@angular/core";

@Component({ selector: 'mat-icon', template: '<span></span>' })
class MockMatIconComponent { @Input() svgIcon: any; @Input() fontSet: any; @Input() fontIcon: any; }


describe(LabEqDbTablesComponent.name, () => {
  let component: LabEqDbTablesComponent;
  let fixture: ComponentFixture<LabEqDbTablesComponent>;
  let rateTables: LabEqRateTableDto[];
  let trades: LabEqTradeDto[];
  let settings = {} as UserAppSettingsLabEqDb;

  beforeEach(waitForAsync(() => {

    const userAppSettingManagerStub = <any>{
      getSettingByKeys() {
        return of(settings);
      },

      setSettingByKeys(value, key) {
      },
    }

    const labEqTradesFacadeStub = <any>{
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
        return of("");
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
      createLabEqTrade: (LabEqTrade: LabEqTradeDto) => { },
      updateLabEqTrade: () => { },
      loadAllLabEqTrades: () => { },
      clearDeletedLabEqTrade: () => { },
      clearRestoredLabEqTrade: () => { },
      clearLabEqTrade: () => { },
      deleteLabEqTrade: () => { },
      duplicateLabEqTrade: () => { },
      restoreLabEqTrade: () => { },
      clearDuplicatedLabEqTrade: () => { },
      clearCreatedLabEqTrade: () => { }
    };

    const dbs = <LabEqDbDto[]>[
      <LabEqDbDto>{ id: 'test-1', name: 'sample-db-1' },
      <LabEqDbDto>{ id: 'test-2', name: 'sample-db-2' },
    ];
    const trades = <LabEqTradeDto[]>[
      <LabEqTradeDto>{ id: 'test-1', name: 'sample-trade-1',databaseId:"DBID" },
      <LabEqTradeDto>{ id: 'test-2', name: 'sample-trade-2',databaseId:"DBID" },
    ];
    const crews = <LabEqCrewDto[]>[
      <LabEqCrewDto>{ id: 'test-1', name: 'sample-crew-1',databaseId:"DBID" },
      <LabEqCrewDto>{ id: 'test-2', name: 'sample-crew-2',databaseId:"DBID" },
    ];
    const labEqDbsFacadeStub = <any>{
      get databases$() {
        return of(dbs);
      },
      get databasesLoaded$() {
        return of(true);
      },
      get databaseError$() {
        return of({});
      },
      get restoredLabEqDb$() {
        return of(undefined);
      },
      get deletedLabEqDb$() {
        return of(undefined);
      },
      get duplicatedLabEqDbId$() {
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
      get getDuplicatedLabEqDb$() {
        return of(undefined);
      },
      get restoredLabEqDbId$() {
        return of(undefined);
      },
      get allTrades$() {
        return of(trades);
      },
      get tradesLoaded$() {
        return of(true);
      },
      get tradesError$() {
        return of({});
      },
      get createdTradeId$() {
        return of(undefined);
      },
      get getCreatedTrade$() {
        return of(undefined);
      },
      get getUpdatedTrade$() {
        return of(undefined);
      },
      get updateTradeError$() {
        return of(undefined);
      },
      get deletedTrade$() {
        return of(undefined);
      },

      
      get allCrews$() {
        return of(crews);
      },
      get crewsLoaded$() {
        return of(true);
      },
      get crewsError$() {
        return of({});
      },
      get getCreatedCrew$() {
        return of(undefined);
      },
      get createdCrewId$() {
        return of(undefined);
      },
      get getUpdatedCrew$() {
        return of(undefined);
      },
      get updateCrewError$() {
        return of(undefined);
      },
      get deletedCrew$() {
        return of(undefined);
      },
      createLabEqDb: (LabEqDb: LabEqDbDto) => { },
      updateLabEqDb: () => { },
      loadAllLabEqDbs: (labEqType: LabEqType) => { },
      clearDeletedLabEqDb: () => { },
      clearRestoredLabEqDb: () => { },
      clearLabEqDb: () => { },
      deleteLabEqDb: () => { },
      duplicateLabEqDb: () => { },
      restoreLabEqDb: () => { },
      clearDuplicatedLabEqDb: () => { },
      clearCreatedLabEqDb: () => { },
      setSelectedDbId: () => { },
      createTrade:(LabEqTrade: LabEqTradeDto)=>{ },
      updateTrade:()=>{ },
      loadAllTrades:(dbId:string)=>{},
      deleteTrade:()=>{},
      loadAllLabEqCrews:(databaseId: string)=>{},    
      createLabEqCrew:(LabEqCrew: LabEqCrewDto)=> {},    
      updateLabEqCrew:(crew: LabEqCrewDto)=> {},    
      deleteLabEqCrewById:(id: string)=> {}
    };

    const snackBarServiceStub = <any>{
      show() { },
      clearEntry() { }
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
      declarations: [LabEqDbTablesComponent, LabEqTableRowComponent],
      imports: [
        UtilsCommonModule,
        RouterTestingModule.withRoutes([{ path: 'labor/ratetable/1', component: LabEqRateTableComponent }]),
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({}),
        UiCommonModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        { provide: LabEqDbsFacade, useFactory: () => labEqDbsFacadeStub },
        //{ provide: LabEqTradesFacade, useFactory: () => labEqTradesFacadeStub },
        { provide: LaborEquipDatabasesConfig, useValue: { laborEquipTradesURI: 'http://localhost:49792/labeqtrades' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LabEqDbTablesComponent);
    component = fixture.componentInstance;
    settings = {} as UserAppSettingsLabEqDb;

    fixture.detectChanges();
    rateTables = MockLabEqRateTableDto.getMockRateTables();
    trades = MockLabEqTradeDto.getMockTrades();

    // tslint:disable: no-bitwise
    // let trade = new LabEqTradeDto();
    // trade.id = '1';
    // trade.code = 'test';
    // trade.name = 'Tester';
    // tables[0].items.push(new EditingLabEqCodeNameRow(TableId.trades, trade, true));

    // trade = new LabEqTradeDto();
    // trade.id = '2';
    // trade.code = 'prog';
    // trade.name = 'Programmer';
    // tables[0].items.push(new EditingLabEqCodeNameRow(TableId.trades, trade, true));

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // it('should onSelectRow', () => {
  //   component.onSelectRow(TableId.trades, "1");
  //   expect(component.tables[0].selectedId).toBe("1");
  // });

  // it('should createOrEditRecord trades', () => {
  //   component.tableIdForCreateOrEditDialog = TableId.trades;

  //   expect(component.tables[0].items.length).toBe(2);

  //   let error = component.createOrEditRecord(TableId.trades, "", "", true);
  //   expect(error).toBeFalsy();
  //   error = component.createOrEditRecord(TableId.trades, "", "", false);
  //   expect(error).toBeTruthy();

  //   error = component.createOrEditRecord(TableId.trades, "carp", "Carpenter");
  //   expect(component.tables[0].items.length).toBe(3);
  //   expect(error).toBeFalsy();

  //   //duplicate should be error
  //   error = component.createOrEditRecord(TableId.trades, "carp", "Carpenter");
  //   expect(component.tables[0].items.length).toBe(3);
  //   expect(error).toBeTruthy();

  //   //update
  //   component.dialogMode = "edit";
  //   component.tables[0].selectedId = "1";
  //   error = component.createOrEditRecord(TableId.trades, "carp", "Carpenter"); //dupe of second record
  //   expect(error).toBeTruthy();
  //   expect(component.tables[0].items.length).toBe(3);
  //   expect(component.tables[0].items[0]["code"]).toBe("test");
  //   expect(component.tables[0].items[0]["name"]).toBe("Tester");

  //   error = component.createOrEditRecord(TableId.trades, "carp2", "Carpenter"); //unique code
  //   expect(error).toBeFalsy();
  //   expect(component.tables[0].items.length).toBe(3);
  //   expect(component.tables[0].items[0]["code"]).toBe("carp2");
  //   expect(component.tables[0].items[0]["name"]).toBe("Carpenter");

  //   error = component.createOrEditRecord(TableId.trades, "12345678901234567890123456789012345678901234567890", "123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890"); //exceed maxLengths
  //   expect(error).toBeTruthy();
  //   expect(component.tables[0].items.length).toBe(3);
  // });

  // it('should createOrEditRecord crews', () => {
  //   component.tableIdForCreateOrEditDialog = TableId.crews;

  //   expect(component.tables[2].items.length).toBe(0);

  //   let error = component.createOrEditRecord(TableId.crews, "", "", true);
  //   expect(error).toBeFalsy();
  //   error = component.createOrEditRecord(TableId.crews, "", "", false);
  //   expect(error).toBeTruthy();

  //   error = component.createOrEditRecord(TableId.crews, "carp", "Carpentry");
  //   expect(component.tables[2].items.length).toBe(1);
  //   expect(error).toBeFalsy();

  //   error = component.createOrEditRecord(TableId.crews, "labor", "Labor");
  //   expect(component.tables[2].items.length).toBe(2);
  //   expect(error).toBeFalsy();

  //   //duplicate should be error
  //   error = component.createOrEditRecord(TableId.crews, "carp", "Anything");
  //   expect(component.tables[2].items.length).toBe(2);
  //   expect(error).toBeTruthy();

  //   //update
  //   component.dialogMode = "edit";
  //   component.tables[2].selectedId = component.tables[2].items[1]["id"]; // select labor crew
  //   error = component.createOrEditRecord(TableId.crews, "carp", "Whatever"); //dupe of existing code
  //   expect(error).toBeTruthy();
  //   expect(component.tables[2].items.length).toBe(2);

  //   error = component.createOrEditRecord(TableId.crews, "carp2", "Carpenter"); //unique code
  //   expect(error).toBeFalsy();
  //   expect(component.tables[2].items.length).toBe(2);
  //   expect(component.tables[2].items[1]["code"]).toBe("carp2");
  //   expect(component.tables[2].items[1]["name"]).toBe("Carpenter");

  //   error = component.createOrEditRecord(TableId.crews, "12345678901234567890123456789012345678901234567890", "123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890"); //exceed maxLengths
  //   expect(error).toBeTruthy();
  //   expect(component.tables[0].items.length).toBe(2);
  // });

  // it('should createOrEditRecord ratetables', () => {
  //   component.tableIdForCreateOrEditDialog = TableId.rateTables;

  //   expect(component.tables[1].items.length).toBe(0);

  //   let error = component.createOrEditRecord(TableId.rateTables, "", "", true);
  //   expect(error).toBeFalsy();
  //   error = component.createOrEditRecord(TableId.rateTables, "", "", false);
  //   expect(error).toBeTruthy();

  //   error = component.createOrEditRecord(TableId.rateTables, "", "2022 RS Means Standard Labor Rates");
  //   expect(component.tables[1].items.length).toBe(1);
  //   expect(error).toBeFalsy();

  //   error = component.createOrEditRecord(TableId.rateTables, "", "2022 RS Means Standard Labor Rates with O&P");
  //   expect(component.tables[1].items.length).toBe(2);
  //   expect(error).toBeFalsy();

  //   //duplicate should be error
  //   error = component.createOrEditRecord(TableId.rateTables, "", "2022 RS Means Standard Labor Rates");
  //   expect(component.tables[1].items.length).toBe(2);
  //   expect(error).toBeTruthy();

  //   //update
  //   component.dialogMode = "edit";
  //   component.tables[1].selectedId = component.tables[1].items[1]["id"]; // select O&P rate table
  //   error = component.createOrEditRecord(TableId.rateTables, "", "2022 RS Means Standard Labor Rates"); //dupe of existing name
  //   expect(error).toBeTruthy();
  //   expect(component.tables[1].items.length).toBe(2);
  //   expect(component.tables[1].items[1]["name"]).toBe("2022 RS Means Standard Labor Rates with O&P"); //so didn't change

  //   error = component.createOrEditRecord(TableId.rateTables, "", "2022 RS Means Standard Labor Rates - In House"); //unique
  //   expect(error).toBeFalsy();
  //   expect(component.tables[1].items.length).toBe(2);
  //   expect(component.tables[1].items[1]["name"]).toBe("2022 RS Means Standard Labor Rates - In House");

  //   error = component.createOrEditRecord(TableId.rateTables, "", "123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890"); //exceed maxLengths
  //   expect(error).toBeTruthy();
  //   expect(component.tables[0].items.length).toBe(2);
  // });

  // it('should createOrEditRecord blends', () => {
  //   component.tableIdForCreateOrEditDialog = TableId.blends;

  //   expect(component.tables[3].items.length).toBe(0);

  //   let error = component.createOrEditRecord(TableId.blends, "", "", true);
  //   expect(error).toBeFalsy();
  //   error = component.createOrEditRecord(TableId.blends, "", "", false);
  //   expect(error).toBeTruthy();

  //   error = component.createOrEditRecord(TableId.blends, "", "10 Hours");
  //   expect(component.tables[3].items.length).toBe(1);
  //   expect(error).toBeFalsy();

  //   error = component.createOrEditRecord(TableId.blends, "", "Holiday");
  //   expect(component.tables[3].items.length).toBe(2);
  //   expect(error).toBeFalsy();

  //   //duplicate should be error
  //   error = component.createOrEditRecord(TableId.blends, "", "10 Hours");
  //   expect(component.tables[3].items.length).toBe(2);
  //   expect(error).toBeTruthy();

  //   //update
  //   component.dialogMode = "edit";
  //   component.tables[3].selectedId = component.tables[3].items[1]["id"]; // select Holiday
  //   error = component.createOrEditRecord(TableId.blends, "", "10 Hours"); //dupe of existing name
  //   expect(error).toBeTruthy();
  //   expect(component.tables[3].items.length).toBe(2);
  //   expect(component.tables[3].items[1]["name"]).toBe("Holiday");

  //   error = component.createOrEditRecord(TableId.blends, "", "Holiday Pay"); //unique
  //   expect(error).toBeFalsy();
  //   expect(component.tables[3].items.length).toBe(2);
  //   expect(component.tables[3].items[1]["name"]).toBe("Holiday Pay");

  //   error = component.createOrEditRecord(TableId.blends, "", "123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890"); //exceed maxLengths
  //   expect(error).toBeTruthy();
  //   expect(component.tables[0].items.length).toBe(2);
  // });

  // it('should editSelectedRecord', () => {
  //   component.tables[0].selectedId = "1";
  //   component.editSelectedRecord(TableId.trades);
  // });

  // it('should deleteSelectedRecord from the top', () => {
  //   component.tables[0].selectedId = "1";
  //   component.deleteSelectedRecord(TableId.trades);
  //   expect(component.tables[0].items.length).toBe(1);
  //   component.deleteSelectedRecord(TableId.trades);
  //   expect(component.tables[0].items.length).toBe(0);
  // });

  // it('should deleteSelectedRecord from the bottom', () => {
  //   component.tables[0].selectedId = "2";
  //   component.deleteSelectedRecord(TableId.trades);
  //   expect(component.tables[0].items.length).toBe(1);
  //   component.deleteSelectedRecord(TableId.trades);
  //   expect(component.tables[0].items.length).toBe(0);
  // });

  // it('should onNewRecordOK', () => {
  //   component.tableIdForCreateOrEditDialog = TableId.trades;
  //   component.onNewRecordOK();
  //   expect(component.tables[0].items.length).toBe(2);
  //   const input = document.getElementById("new-record-code-input") as HTMLInputElement;
  //   input.value = "carp";
  //   component.onNewRecordOK();
  //   expect(component.tables[0].items.length).toBe(3);
  // });

  // it('should onNewRecordCancel', () => {
  //   component.onNewRecordCancel();
  // });

  // // it('should showFind', () => {
  // //   component.toggleFind(TableId.trades);
  // //   fixture.detectChanges();
  // //   component.ngOnInit();
  // //   expect(component.tables[0].showFind).toBeTruthy();
  // // });

  // it('should onNewRecordCancel', () => {
  //   const onNewRecordCancel = spyOn(component, "onNewRecordCancel");
  //   const event = new KeyboardEvent("keydown", {key: "Enter"});
  //   component.onNewRecordCloseKeyDown(event);
  //   expect(onNewRecordCancel).toHaveBeenCalled();
  // });

  // it('should onNewRecordCodeKeyDown Enter', () => {
  //   const onNewRecordOK = spyOn(component, "onNewRecordOK");
  //   const event = new KeyboardEvent("keydown", {key: "Enter"});
  //   component.onNewRecordCodeKeyDown(event);
  //   expect(onNewRecordOK).toHaveBeenCalled();
  // });

  // it('should onNewLabEqCodeKeyDown Escape', () => {
  //   const onNewLabEqDbCancel = spyOn(component, "onNewRecordCancel");
  //   const event = new KeyboardEvent("keydown", {key: "Escape"});
  //   component.onNewRecordCodeKeyDown(event);
  //   expect(onNewLabEqDbCancel).toHaveBeenCalled();
  // });

  // it('should onNewRecordNameKeyDown Enter', () => {
  //   const onNewRecordOK = spyOn(component, "onNewRecordOK");
  //   const event = new KeyboardEvent("keydown", {key: "Enter"});
  //   component.onNewRecordNameKeyDown(event);
  //   expect(onNewRecordOK).toHaveBeenCalled();
  // });

  // it('should onNewLabEqNameKeyDown Escape', () => {
  //   const onNewLabEqDbCancel = spyOn(component, "onNewRecordCancel");
  //   const event = new KeyboardEvent("keydown", {key: "Escape"});
  //   component.onNewRecordNameKeyDown(event);
  //   expect(onNewLabEqDbCancel).toHaveBeenCalled();
  // });

  // it('should onClickOutside', () => {
  //   component.tables[0].selectedId = "1";
  //   component.onClickOutside(TableId.trades);
  //   expect(component.tables[0].selectedId).toBeUndefined();
  // });

  /*
    it('should doFindNext', () => {
      component.tables[0].selectedId = "1";
      component.doFindNext(TableId.trades, "e");
      expect(component.tables[0].selectedId).toBe("2"); //name: Programmer
      component.doFindNext(TableId.trades, "e");
      expect(component.tables[0].selectedId).toBe("1"); //code: test
  
      component.tables[0].matchWholeWord = true;
      component.doFindNext(TableId.trades, "Programmer");
      expect(component.tables[0].selectedId).toBe("2");
  
      component.doFindNext(TableId.trades, "Test");
      expect(component.tables[0].selectedId).toBe("1");
  
      component.tables[0].matchWholeWord = true;
      component.tables[0].matchCase = true;
      component.doFindNext(TableId.trades, "test");
      expect(component.tables[0].selectedId).toBe("1");
  
      component.tables[0].matchWholeWord = false;
      component.tables[0].matchCase = true;
      component.doFindNext(TableId.trades, "prog");
      expect(component.tables[0].selectedId).toBe("2");
  
      component.tables[0].matchWholeWord = false;
      component.tables[0].matchCase = false;
      component.doFindNext(TableId.trades, "test");
      expect(component.tables[0].selectedId).toBe("1");
  
      component.tables[0].matchWholeWord = true;
      component.tables[0].matchCase = false;
      component.doFindNext(TableId.trades, "pr");
      expect(component.tables[0].selectedId).toBe("1");
  
      component.doFindNext(TableId.trades, "");
      expect(component.tables[0].selectedId).toBe("1");
  
      component.tables[0].selectedId = undefined;
      component.doFindNext(TableId.trades, "Test");
      expect(component.tables[0].selectedId).toBe("1");
    });
  
    it('should doFindPrevious', () => {
      component.tables[0].selectedId = "2";
      component.doFindPrevious(TableId.trades, "tes");
      expect(component.tables[0].selectedId).toBe("1");
      component.doFindPrevious(TableId.trades, "pro");
      expect(component.tables[0].selectedId).toBe("2");
  
      component.tables[0].matchWholeWord = true;
      component.doFindPrevious(TableId.trades, "tes");
      expect(component.tables[0].selectedId).toBe("2");
  
      component.doFindPrevious(TableId.trades, "test");
      expect(component.tables[0].selectedId).toBe("1");
  
      component.tables[0].matchWholeWord = true;
      component.tables[0].matchCase = true;
      component.doFindPrevious(TableId.trades, "test");
      expect(component.tables[0].selectedId).toBe("1");
  
      component.tables[0].matchWholeWord = false;
      component.tables[0].matchCase = true;
      component.doFindPrevious(TableId.trades, "test");
      expect(component.tables[0].selectedId).toBe("1");
  
      component.tables[0].matchWholeWord = false;
      component.tables[0].matchCase = false;
      component.doFindPrevious(TableId.trades, "prog");
      expect(component.tables[0].selectedId).toBe("2");
  
      component.tables[0].matchWholeWord = true;
      component.tables[0].matchCase = false;
      component.doFindPrevious(TableId.trades, "z");
      expect(component.tables[0].selectedId).toBe("2");
  
      component.doFindPrevious(TableId.trades, "");
      expect(component.tables[0].selectedId).toBe("2");
  
      component.tables[0].selectedId = undefined;
      component.doFindPrevious(TableId.trades, "Test");
      expect(component.tables[0].selectedId).toBe("1");
    });
  
    it('should findTextOnKeyDown Enter', () => {
      component.tables[0].showFind = true;
      fixture.detectChanges();
      const doFindNext = spyOn(component, "doFindNext").and.callThrough();
      component.tables[0].findLogic.value = "prog";
      const event = new KeyboardEvent("keydown", {key: "Enter"});
      component.findTextOnKeyDown(TableId.trades, event);
      expect(doFindNext).toHaveBeenCalled();
      expect(component.tables[0].selectedId).toBe("2");
    });
  
    it('should findTextOnKeyDown F3', () => {
      component.tables[0].showFind = true;
      fixture.detectChanges();
      const doFindNext = spyOn(component, "doFindNext").and.callThrough();
      component.tables[0].findLogic.value = "prog";
      const event = new KeyboardEvent("keydown", {key: "F3"});
      component.findTextOnKeyDown(TableId.trades, event);
      expect(doFindNext).toHaveBeenCalled();
      expect(component.tables[0].selectedId).toBe("2");
    });
  
    it('should findTextOnKeyDown shift+Enter', () => {
      const doFindPrevious = spyOn(component, "doFindPrevious");
      component.tables[0].showFind = true;
      fixture.detectChanges();
      component.tables[0].findLogic.value = "Test";
      const event = new KeyboardEvent("keydown", {key: "Enter", shiftKey: true});
      component.findTextOnKeyDown(TableId.trades, event);
      expect(doFindPrevious).toHaveBeenCalled();
    });
  
    it('should findTextOnKeyDown shift+F3', () => {
      const doFindPrevious = spyOn(component, "doFindPrevious");
      component.tables[0].showFind = true;
      fixture.detectChanges();
      component.tables[0].findLogic.value = "Test";
      const event = new KeyboardEvent("keydown", {key: "F3", shiftKey: true});
      component.findTextOnKeyDown(TableId.trades, event);
      expect(doFindPrevious).toHaveBeenCalled();
    });
  
    it('should onFindNext', () => {
      const findTextIn = spyOn(component, "findTextIn").and.callThrough();
      component.tables[0].showFind = true;
      fixture.detectChanges();
      component.tables[0].selectedId = "1";
      component.tables[0].findLogic.value = "e";
      component.onFindNext(TableId.trades);
      expect(component.tables[0].findLogic.value).toBe("e");
      expect(findTextIn).toHaveBeenCalled();
      expect(component.tables[0].selectedId).toBe("2");
    });
  
    it('should onFindPrevious', () => {
      const findTextIn = spyOn(component, "findTextIn").and.callThrough();
      component.tables[0].showFind = true;
      fixture.detectChanges();
      component.tables[0].selectedId = "1";
      component.tables[0].findLogic.value = "e";
      component.onFindPrevious(TableId.trades);
      expect(component.tables[0].findLogic.value).toBe("e");
      expect(findTextIn).toHaveBeenCalled();
      expect(component.tables[0].selectedId).toBe("2");
    });
  
    it('should onmatchcaseClick', () => {
      component.onmatchcaseClick(TableId.trades);
      expect(component.tables[0].matchCase).toBe(true);
      component.onmatchcaseClick(TableId.trades);
      expect(component.tables[0].matchCase).toBe(false);
    });
  
    it('should onmatchwholewordClick', () => {
      component.onmatchwholewordClick(TableId.trades);
      expect(component.tables[0].matchWholeWord).toBe(true);
      component.onmatchwholewordClick(TableId.trades);
      expect(component.tables[0].matchWholeWord).toBe(false);
    });
  */
  /*
    it('should onShowCreateModal create', () => {
      component.onShowCreateModal(TableId.trades, "create");
      fixture.detectChanges();
      const input = document.getElementById("new-record-name-input") as HTMLInputElement;
      expect(input).toBeTruthy();
    });
  
    it('should onShowCreateModal edit', () => {
      component.onShowCreateModal(TableId.trades, "edit");
      const input = document.getElementById("new-record-code-input") as HTMLInputElement;
      expect(input).toBeTruthy();
    });
  
    it('should onChangeNewRecordCode', () => {
      component.onShowCreateModal(TableId.trades, "create");
      const input = document.getElementById("new-record-code-input") as HTMLInputElement;
      const errordiv = document.getElementById("new-record-code-error") as HTMLElement;
  
      input.value = "test";
      component.onChangeNewRecordCode();
      let error = errordiv.innerText;
      expect(error.length > 0).toBe(true);
  
      input.value = "unique";
      component.onChangeNewRecordCode();
      error = errordiv.innerText;
      expect(error.length > 0).toBe(false);
    });
  
    it('should onChangeNewRecordName', () => {
      component.onShowCreateModal(TableId.trades, "create");
      const input = document.getElementById("new-record-name-input") as HTMLInputElement;
      const errordiv = document.getElementById("new-record-name-error") as HTMLElement;
  
      input.value = "tester";
      component.onChangeNewRecordName();
      let error = errordiv.innerText;
      expect(error.length > 0).toBe(false);
  
      input.value = "test";
      component.onChangeNewRecordName();
      error = errordiv.innerText;
      expect(error.length > 0).toBe(false);
    });
  
    it('should onDoubleClickRow', () => {
      const edit = spyOn(component, "editSelectedRecord").and.callThrough();
      component.onDoubleClickRow(TableId.trades, "1");
      expect(component.tables[0].selectedId).toBe("1");
      expect(edit).toHaveBeenCalled();
    });
  
    it('should onKeyDownTable', () => {
      const edit = spyOn(component, "editSelectedRecord").and.callThrough();
      let event = new KeyboardEvent("keydown", {key: "ArrowDown"});
      component.tables[0].selectedId = "1";
      component.onTableKeyDown(event, component.tables[0]);
      expect(component.tables[0].selectedId).toBe("2");
      component.onTableKeyDown(event, component.tables[0]);
      expect(component.tables[0].selectedId).toBe("2");
  
      event = new KeyboardEvent("keydown", {key: "ArrowUp"});
      component.onTableKeyDown(event, component.tables[0])
      expect(component.tables[0].selectedId).toBe("1");
      component.onTableKeyDown(event, component.tables[0])
      expect(component.tables[0].selectedId).toBe("1");
  
      event = new KeyboardEvent("keydown", {key: "f", ctrlKey: true});
      component.onTableKeyDown(event, component.tables[0])
      expect(component.tables[0].findState.findIsExpanded).toBe(true);
  
      event = new KeyboardEvent("keydown", {key: "Enter"});
      component.onTableKeyDown(event, component.tables[0])
      expect(edit).toHaveBeenCalled();
    });
    */


  it('should create tables', () => {
    expect(component).toBeTruthy();

    const rateTable = rateTables[0];
    let row = new LabEqItemRow(TableId.rateTables, rateTable, true);
    expect(row.id).toBe(rateTable.id);
    expect(row.code).toBeFalsy();
    expect(row.name).toBe(rateTable.name);
    expect(row.lastModified).toBe(rateTable.lastModified);

    const trade = trades[0];
    row = new LabEqItemRow(TableId.rateTables, trade, true);
    expect(row.id).toBe(trade.id);
    expect(row.code).toBe(trade.code);
    expect(row.name).toBe(trade.name);
    expect(row.lastModified).toBe(trade.lastModified);

  });

  it('should deleteItemFromService', () => {
    const table = component.getTable(TableId.rateTables);
    table.items = rateTables.map(rt => new LabEqItemRow(TableId.rateTables, rt, true));
    let row0 = table.items[0];
    let row1 = table.items[1];

    row0.isNewItem = false;
    table.selectedRow = row0;
    component.deleteItemFromService(table.selectedRow);
    expect(table.selectedRow).toBe(row1);

    row0 = table.items[0];
    row1 = table.items[1];

    row0.isNewItem = true;
    table.selectedRow = row0;
    component.deleteItemFromService(table.selectedRow);
    expect(table.selectedRow).toBe(row1);

    // delete last row, new selected row is last-but-1
    row0 = table.items[table.items.length - 2];
    row1 = table.items[table.items.length - 1];

    table.selectedRow = row1;
    component.deleteItemFromService(table.selectedRow);
    expect(table.selectedRow).toBe(row0);

    component.deleteFailed(row1, { failedDelete: true });

    // coverage
    component.invokeCommandOnRow(undefined);
    component.invokeCommandOnRow({ row: row1, menuItem: MoreKeys.Duplicate });
    component.invokeCommandOnRow({ row: row1, menuItem: MoreKeys.Delete });
    component.invokeCommandOnRow({ row: row1, menuItem: MoreKeys.Up });
    component.invokeCommandOnRow({ row: row1, menuItem: MoreKeys.Down });
    component.invokeCommandOnRow({ row: row1, menuItem: "" });
  });

  it('should duplicateLabEqItemRow', () => {
    const table = component.getTable(TableId.rateTables);
    table.items = rateTables.map(rt => new LabEqItemRow(TableId.rateTables, rt, true));
    let row0 = table.items[0];
    component.duplicateLabEqItemRow(row0);
  });

  it('should createColumnInfos', () => {
    let table = component.getTable(TableId.rateTables);
    component.createTableColumnInfos(table.id);
    expect(table.columnInfos.length).toBe(2);
    expect(table.initialSortFieldName).toBeTruthy();

    table = component.getTable(TableId.trades);
    component.createTableColumnInfos(table.id);
    expect(table.columnInfos.length).toBe(3);
    expect(table.initialSortFieldName).toBeTruthy();

  });

  it('should onTextEditChanged 1', () => {
    let table = component.getTable(TableId.rateTables);
    table.items = rateTables.map(item => new LabEqItemRow(TableId.rateTables, item, true));

    const row0 = table.items[0];
    row0.isNewItem = true;

    const spy1 = spyOn(component, "createToFacade");
    component.onTextEditChanged({ row: row0, fieldName: "name", newValue: "hello" });
    expect(row0.name).toBe("hello");
    expect(spy1).toHaveBeenCalled();

    // coverage
    component.createToFacade(row0.labEqItem, row0.tableId);
  });

  it('should onTextEditChanged 2', () => {
    let table = component.getTable(TableId.rateTables);
    table.items = rateTables.map(item => new LabEqItemRow(TableId.rateTables, item, true));

    const row0 = table.items[0];
    row0.isNewItem = true;

    component.onTextEditChanged({ row: row0, fieldName: "name", newValue: "hello" });

    const spy2 = spyOn(component, "createToFacade");
    component.onTextEditChanged({ row: row0, fieldName: "name", newValue: "hello" });
    expect(row0.name).toBe("hello");
    expect(spy2).toHaveBeenCalledTimes(0);
  });

  it('should onTextEditChanged 3', () => {
    let table = component.getTable(TableId.rateTables);
    table.items = rateTables.map(item => new LabEqItemRow(TableId.rateTables, item, true));

    const row0 = table.items[0];
    const spy3 = spyOn(component, "patchToFacade");
    row0.isNewItem = false;
    component.onTextEditChanged({ row: row0, fieldName: "name", newValue: "goodbye" });
    expect(row0.name).toBe("goodbye");
    expect(spy3).toHaveBeenCalled();

    // coverage
    component.patchToFacade(row0.labEqItem, row0.tableId, new JsonPatch());
  });

  it('should patchToFacade', () => {
    component.tables.forEach(table => {
      table.items = rateTables.map(item => new LabEqItemRow(table.id, item, true));
      const row0 = table.items[0];
      component.patchToFacade(row0.labEqItem, row0.tableId, new JsonPatch());
    });
  });

  it('should onTextEditChanged - name but no code', () => {
    let table = component.getTable(TableId.trades);
    table.items = trades.map(item => new LabEqItemRow(TableId.trades, item, true));

    const row0 = table.items[0];
    row0.isNewItem = true;
    row0.code = "";
    row0.name = "";
    row0.codeLogic.errorCode = "";
    row0.codeLogic.errorArgs = {};
    row0.nameLogic.errorCode = "";
    row0.nameLogic.errorArgs = {};

    component.onTextEditChanged({ row: row0, fieldName: "name", newValue: "hello" });
    expect(row0.codeLogic.errorCode).toBeTruthy();
  });

  it('should validateName', () => {
    let table = component.getTable(TableId.trades);
    table.items = trades.map(item => new LabEqItemRow(TableId.trades, item, true));

    const row0 = table.items[0];
    const row1 = table.items[1];
    let result = component.validateFieldChange(row0, "code", "hello");
    expect(result.errorCode).toBeFalsy();

    result = component.validateFieldChange(row1, "code", row0.code);
    expect(result.errorCode).toBeTruthy();

    row0.isNewItem = true;
    result = component.validateFieldChange(row0, "code", " ");
    expect(result.errorCode).toBeFalsy();

    row0.isNewItem = false;
    result = component.validateFieldChange(row0, "code", " ");
    expect(result.errorCode).toBeTruthy();

  });

  it('should createLabEqItemRow', () => {
    let table = component.getTable(TableId.trades);
    table.items = trades.map(item => new LabEqItemRow(TableId.trades, item, true));

    let row0 = table.items[0];
    table.selectedRow = undefined;

    component.isNewLabEqDb = true;
    component.createLabEqItemRow(TableId.trades)
    expect(table.selectedRow === row0).toBeFalsy();

    // component.isNewLabEqDb = false;
    // let rowNew = component.createLabEqItemRow(TableId.trades)
    // expect(table.selectedRow === rowNew).toBeTruthy();

    component.onRowClick({ row: row0, textInputFieldName: "name" });
    expect(table.selectedRow === row0).toBeTruthy();

    component.onRowDoubleClick({ row: row0 });
    expect(table.selectedRow === row0).toBeTruthy();

    component.onNonRowClick(TableId.trades);
    expect(table.selectedRow === row0).toBeFalsy();

    component.editLabEqItemRow(row0);
    row0 = new LabEqItemRow(TableId.crews, component.createLabEqItemDto(TableId.crews));
    component.editLabEqItemRow(row0);
    row0 = new LabEqItemRow(TableId.rateTables, component.createLabEqItemDto(TableId.rateTables));
    component.editLabEqItemRow(row0);
    row0 = new LabEqItemRow(TableId.blends, component.createLabEqItemDto(TableId.blends));
    component.editLabEqItemRow(row0);
    row0 = new LabEqItemRow(TableId.databases, component.createLabEqItemDto(TableId.databases));
    component.editLabEqItemRow(row0);
  });

  it("should initializeEmptyState", () => {
    let table = component.getTable(TableId.trades);

    table.initializeEmptyState();
    expect(table.emptyStateData.title).toBeTruthy();
  });

  it("should execute findState and validateInputField methods", () => {
    let tableTrades = component.getTable(TableId.trades);
    tableTrades.items = trades.map(item => new LabEqItemRow(TableId.trades, item, true));

    component.tables.forEach(table => {
      expect(table.findState.getColumnCount()).toBe(1);
      expect(table.findState.getRowCount()).toBe(table.items.length);
      expect(table.findState.getFindStartAt()).toBeUndefined();
      if (table.id == TableId.trades)
        expect(table.findState.getCellTextAt(0, 0)).toContain(trades[0].code);
      table.findState.textWasFound(0, 0);
      if (table.id == TableId.trades)
        expect(table.selectedRow).toBe(tableTrades.items[0]);
    });
  });

  it("loadUserSettings", () => {
    let tableTrades = component.getTable(TableId.trades);
    settings.page = { closedTables: {}, tableHeights: {} };
    settings.page.closedTables = undefined;
    settings.page.tableHeights = undefined;
    component.loadUserSettings();

    tableTrades.isVisible = true;
    settings.page.closedTables = {};
    settings.page.closedTables[TableId.trades] = true;
    component.loadUserSettings();
    expect(tableTrades.isVisible).toBe(false);

    settings.page.tableHeights = {};
    settings.page.tableHeights[TableId.trades] = "";
    component.loadUserSettings();
    settings.page.tableHeights[TableId.trades] = "1px";
    component.loadUserSettings();
    expect(tableTrades.containerDivHeight).toBe("1px");

    expect(tableTrades.isVisible).toBe(false);
  });

  it("saveUserSettings", () => {
    let tableTrades = component.getTable(TableId.trades);
    settings.page = { closedTables: {}, tableHeights: {} };

    settings.page.closedTables = undefined;
    settings.page.tableHeights = undefined;

    component.saveUserSettings();

    tableTrades.isVisible = false;
    settings.page.closedTables = {};
    settings.page.closedTables[TableId.trades] = true;
    component.saveUserSettings();

    settings.page.tableHeights = {};
    settings.page.tableHeights[TableId.trades] = "1px";
    component.saveUserSettings();
  });

  it("resizeObserverCallback", () => {
    let tableTrades = component.getTable(TableId.trades);
    if (!tableTrades.containerDiv) {
      tableTrades.containerDiv = document.createElement("div");
      tableTrades.containerDiv.id = tableTrades.containerDivId;
    }

    let entry = { target: tableTrades.containerDiv } as unknown as ResizeObserverEntry;
    let entries: ResizeObserverEntry[] = [entry];
    component.resizeObserverCallback(entries);
    tableTrades.containerDiv.style.height = "1000px";
    component.resizeObserverCallback(entries);
  });

  it("databaseNameEditingComplete", () => {
    component.labEqDbDto.name = "first";
    component.databaseNameEditingComplete();
    component.databaseNameLogic.value = "new name";
    component.databaseNameEditingComplete();
    component.databaseNameLogic.value = "";
    component.databaseNameEditingComplete();
    component.existingOtherLabEqDbNames["hello"];
    component.databaseNameLogic.value = "hello";
    component.databaseNameEditingComplete();

  });

  it("labEqDbCreationSuccess", () => {
    component.labEqItemCreationSuccess(TableId.trades, "");
    component.labEqItemCreationSuccess(TableId.trades, "1");
  });

  it("cardCheckBoxClicked", () => {
    component.cardCheckBoxClicked(TableId.rateTables);
    component.cardCheckBoxClicked("");
    component.isCardChecked(TableId.rateTables);
    component.isCardChecked("");

  });

  it("onTableKey", () => {
    let table = component.getTable(TableId.trades);
    let event = new KeyboardEvent("keyup", { key: "Enter" });

    component.onTableKeyUp(event, table);

    event = new KeyboardEvent("keydown", { key: "f", ctrlKey: true });
    component.onTableKeyDown(event, table);
  });

  it("copyFromItemRow", () => {
    let table = component.getTable(TableId.trades);
    table.items = trades.map(item => new LabEqItemRow(TableId.trades, item, true));
    let row0 = table.items[0];
    let row1 = table.items[1];

    component.copyFromItemRow(table, row0, row1);

    table = component.getTable(TableId.rateTables);
    table.items = rateTables.map(item => new LabEqItemRow(TableId.rateTables, item, true));
    row0 = table.items[0];
    row1 = table.items[1];
    component.copyFromItemRow(table, row0, row1);
  });


  it("getTableItem", () => {
    let table = component.getTable(TableId.trades);
    table.items = trades.map(item => new LabEqItemRow(TableId.trades, item, true));

    component.getTableItem("", "");
    component.getTableItem(TableId.trades, "");
    let found = component.getTableItem(TableId.trades, table.items[0].id);
    expect(found).toBe(table.items[0]);

  });

  it("parseRoutePath", () => {
    component.parseRoutePath("labor/");
    expect(component.labEqType).toBe(LabEqType.Labor);
    component.parseRoutePath("equip/");
    expect(component.labEqType).toBe(LabEqType.Equipment);
  });

  it("coverage", () => {
    expect(component.snackBarIsOpen).toBeFalse();
  });


});
