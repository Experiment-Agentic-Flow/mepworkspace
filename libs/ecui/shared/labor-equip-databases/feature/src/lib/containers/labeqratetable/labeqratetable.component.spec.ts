import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { LabEqRateTableComponent } from './labeqratetable.component';
//import { LabEqRateTableRowComponent } from '../../components/labeqdbrow/labeqdb-row.component';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqRateTableDto /*, LabEqRateTableService, LabEqRateTablesFacade*/ } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ChangeDetectorRef } from '@angular/core';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import {
  SnackbarService,
  TextInputComponent,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  SnackbarEntry,
  PrimaryButtonComponent,
  BreadcrumbComponent,
  ComboTitleComponent,
  SpinnerComponent,
  BsSimpleModalComponent,
  TextInputErrorComponent,
  MoreMenuComponent,
  BsComponentModalComponent,
  IconButtonComponent
} from '@hcworkspace/ecui/ui-common';
import { nameof, TrackableChangeUpdate, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MockComponent } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { MockMatIconComponent } from '../../components/labeqdbrow/labeqdb-row.component.spec';
import { TypeId } from '@hcworkspace/ecui/shared/estimates/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

xdescribe('LabEqRateTableComponent', () => {
  let component: LabEqRateTableComponent;
  let fixture: ComponentFixture<LabEqRateTableComponent>;

  beforeEach(waitForAsync(() => {
    const LabEqRateTableFacadeStub = <any>{
      get allLabEqRateTables$() {
        return of([]);
      },
      get loaded$() {
        return of(true);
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
      editLabEqRateTable: () => {},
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
      declarations: [LabEqRateTableComponent, /*LabEqRateTableRowComponent*/, 
        TextInputComponent, IconButtonComponent, SpinnerComponent, PrimaryButtonComponent, 
        BsComponentModalComponent ],
      imports: [
        UtilsCommonModule,
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        //{ provide: LabEqRateTablesFacade, useFactory: () => LabEqRateTableFacadeStub },
        { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: 'http://localhost:49792/labeqdbs' } },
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

    fixture.detectChanges();

    let allLabEqRateTableDtos = [];

    // tslint:disable: no-bitwise
    //All LabEqRateTable
    let labEqDb = new LabEqRateTableDto();
    labEqDb.id = '1';
    labEqDb.name = 'Test 1';
    allLabEqRateTableDtos.push(labEqDb);

    labEqDb = new LabEqRateTableDto();
    labEqDb.id = '2';
    labEqDb.name = 'Test 2';
    allLabEqRateTableDtos.push(labEqDb);

    component.allLabEqRateTables = allLabEqRateTableDtos;
    // component.matchcase = false;
    // component.matchwholeword = false;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /*
  it('should onSelectRow', () => {
    component.onSelectRow("1");
    expect(component.selectedLabEqRateTableId).toBe("1");
  });

  it('should addLabEqRateTable', () => {
    expect(component.allLabEqRateTables.length).toBe(2);
    component.addLabEqRateTable("");
    expect(component.allLabEqRateTables.length).toBe(2);
    component.addLabEqRateTable("Test 1");
    expect(component.allLabEqRateTables.length).toBe(2);
    component.addLabEqRateTable("Test 3");
    expect(component.allLabEqRateTables.length).toBe(3);
  });

  it('should onChanged', () => {
    const change = new TrackableChangeUpdate("1", "1", TypeId.LabEqDatabase, nameof<LabEqRateTableDto>("name"), component.allLabEqRateTables[0].name, "Different");
    component.onRenameLabEq(change);
  });

  it('should editSelectedLabEqRateTable', () => {
    component.selectedLabEqRateTableId = "1";
    component.editSelectedLabEqRateTable();
  });

  it('should deleteSelectedLabEqRateTable from the top', () => {
    component.selectedLabEqRateTableId = "1";
    component.deleteSelectedLabEqRateTable();
    expect(component.allLabEqRateTables.length).toBe(1);
    component.deleteSelectedLabEqRateTable();
    expect(component.allLabEqRateTables.length).toBe(0);
  });

  it('should deleteSelectedLabEqRateTable from the bottom', () => {
    component.selectedLabEqRateTableId = "2";
    component.deleteSelectedLabEqRateTable();
    expect(component.allLabEqRateTables.length).toBe(1);
    component.deleteSelectedLabEqRateTable();
    expect(component.allLabEqRateTables.length).toBe(0);
  });

  it('should duplicateSelectedLabEqRateTable', () => {
    component.selectedLabEqRateTableId = "1";
    component.duplicateSelectedLabEqRateTable();
  });

  it('should showFind', () => {
    component.toggleFind();
    fixture.detectChanges();
    component.ngOnInit();
    expect(component.findTextInput).toBeTruthy();
  });

  it('should onClick', () => {
    component.selectedLabEqRateTableId = "1";
    component.onClick();
    expect(component.selectedLabEqRateTableId).toBeUndefined();
  });

  it('should doFindNext', () => {
    component.selectedLabEqRateTableId = "1";
    component.doFindNext("Tes");
    expect(component.selectedLabEqRateTableId).toBe("2");
    component.doFindNext("Tes");
    expect(component.selectedLabEqRateTableId).toBe("1");

    component.matchwholeword = true;
    component.doFindNext("Tes");
    expect(component.selectedLabEqRateTableId).toBe("1");

    component.doFindNext("Test");
    expect(component.selectedLabEqRateTableId).toBe("2");

    component.matchwholeword = true;
    component.matchcase = true;
    component.doFindNext("test");
    expect(component.selectedLabEqRateTableId).toBe("2");

    component.matchwholeword = false;
    component.matchcase = true;
    component.doFindNext("test");
    expect(component.selectedLabEqRateTableId).toBe("2");

    component.matchwholeword = false;
    component.matchcase = false;
    component.doFindNext("test");
    expect(component.selectedLabEqRateTableId).toBe("1");

    component.matchwholeword = true;
    component.matchcase = false;
    component.doFindNext("2");
    expect(component.selectedLabEqRateTableId).toBe("2");

    component.doFindNext("");
    expect(component.selectedLabEqRateTableId).toBe("2");

    component.selectedLabEqRateTableId = undefined;
    component.doFindNext("Test");
    expect(component.selectedLabEqRateTableId).toBe("2");

    component.selectedLabEqRateTableId = undefined;
    component.allLabEqRateTables = undefined;
    component.doFindNext("Test");
    expect(component.selectedLabEqRateTableId).toBe(undefined);

    component.selectedLabEqRateTableId = undefined;
    component.allLabEqRateTables = undefined;
    component.doFindNext("Test");
    expect(component.selectedLabEqRateTableId).toBe(undefined);
  });

  it('should doFindPrevious', () => {
    component.selectedLabEqRateTableId = "2";
    component.doFindPrevious("Tes");
    expect(component.selectedLabEqRateTableId).toBe("1");
    component.doFindPrevious("Tes");
    expect(component.selectedLabEqRateTableId).toBe("2");

    component.matchwholeword = true;
    component.doFindPrevious("Tes");
    expect(component.selectedLabEqRateTableId).toBe("2");

    component.doFindPrevious("Test");
    expect(component.selectedLabEqRateTableId).toBe("1");

    component.matchwholeword = true;
    component.matchcase = true;
    component.doFindPrevious("test");
    expect(component.selectedLabEqRateTableId).toBe("1");

    component.matchwholeword = false;
    component.matchcase = true;
    component.doFindPrevious("test");
    expect(component.selectedLabEqRateTableId).toBe("1");

    component.matchwholeword = false;
    component.matchcase = false;
    component.doFindPrevious("test");
    expect(component.selectedLabEqRateTableId).toBe("2");

    component.matchwholeword = true;
    component.matchcase = false;
    component.doFindPrevious("1");
    expect(component.selectedLabEqRateTableId).toBe("1");

    component.doFindPrevious("");
    expect(component.selectedLabEqRateTableId).toBe("1");

    component.selectedLabEqRateTableId = undefined;
    component.doFindPrevious("Test");
    expect(component.selectedLabEqRateTableId).toBe("1");

    component.selectedLabEqRateTableId = undefined;
    component.allLabEqRateTables = undefined;
    component.doFindPrevious("Test");
    expect(component.selectedLabEqRateTableId).toBe(undefined);

    component.selectedLabEqRateTableId = undefined;
    component.allLabEqRateTables = undefined;
    component.doFindPrevious("Test");
    expect(component.selectedLabEqRateTableId).toBe(undefined);
  });

  it('should findTextOnKeyUp Enter', () => {
    component.showFind = true;
    fixture.detectChanges();
    expect(component.findTextInput).toBeTruthy();
    const doFindNext = spyOn(component, "doFindNext").and.callThrough();
    component.findLogic.value = "Test";
    const event = new KeyboardEvent("keyup", {key: "Enter"});
    component.findTextOnKeyUp(event);
    expect(doFindNext).toHaveBeenCalled();
    expect(component.selectedLabEqRateTableId).toBe("2");
  });

  it('should findTextOnKeyUp F3', () => {
    const doFindNext = spyOn(component, "doFindNext");
    component.showFind = true;
    fixture.detectChanges();
    component.findLogic.value = "Test";
    const event = new KeyboardEvent("keyup", {key: "F3"});
    component.findTextOnKeyUp(event);
    expect(doFindNext).toHaveBeenCalled();
  });

  it('should findTextOnKeyUp shift+F3', () => {
    const doFindPrevious = spyOn(component, "doFindPrevious");
    component.showFind = true;
    fixture.detectChanges();
    component.findLogic.value = "Test";
    const event = new KeyboardEvent("keyup", {key: "Enter", shiftKey: true});
    component.findTextOnKeyUp(event);
    expect(doFindPrevious).toHaveBeenCalled();
  });

  it('should findTextOnKeyUp shift+F3', () => {
    const doFindPrevious = spyOn(component, "doFindPrevious");
    component.showFind = true;
    fixture.detectChanges();
    component.findLogic.value = "Test";
    const event = new KeyboardEvent("keyup", {key: "F3", shiftKey: true});
    component.findTextOnKeyUp(event);
    expect(doFindPrevious).toHaveBeenCalled();
  });

  it('should onFindNext', () => {
    const findTextIn = spyOn(component, "findTextIn").and.callThrough();
    component.showFind = true;
    fixture.detectChanges();
    component.selectedLabEqRateTableId = "1";
    component.findLogic.value = "Test";
    component.onFindNext();
    expect(component.findTextInput).toBeTruthy();
    expect(component.findLogic.value).toBe("Test");
    expect(findTextIn).toHaveBeenCalled();
    expect(component.selectedLabEqRateTableId).toBe("2");
  });

  it('should onFindPrevious', () => {
    const findTextIn = spyOn(component, "findTextIn").and.callThrough();
    component.showFind = true;
    fixture.detectChanges();
    component.selectedLabEqRateTableId = "1";
    component.findLogic.value = "Test";
    component.onFindPrevious();
    expect(component.findTextInput).toBeTruthy();
    expect(component.findLogic.value).toBe("Test");
    expect(findTextIn).toHaveBeenCalled();
    expect(component.selectedLabEqRateTableId).toBe("2");
  });

  it('should onmatchcaseClick', () => {
    component.onmatchcaseClick();
    expect(component.matchcase).toBe(true);
    component.onmatchcaseClick();
    expect(component.matchcase).toBe(false);
  });

  it('should onmatchwholewordClick', () => {
    component.onmatchwholewordClick();
    expect(component.matchwholeword).toBe(true);
    component.onmatchwholewordClick();
    expect(component.matchwholeword).toBe(false);
  });
  */
});