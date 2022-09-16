import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { LabEqDbTableComponent } from './labeqdb.component';
import { LabEqDbRowComponent } from '../../components/labeqdbrow/labeqdb-row.component';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LabEqDbsFacade } from '@hcworkspace/ecui/labor-equip-databases/data-access';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqDbDto, LabEqDbService } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ChangeDetectorRef } from '@angular/core';
import { CostLibraryConfig } from '@hcworkspace/ecui/cost-library/data-access';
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
  BsComponentModalComponent
} from '@hcworkspace/ecui/ui-common';
import { nameof, TrackableChangeUpdate, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MockComponent } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { MockMatIconComponent } from '../../components/labeqdbrow/labeqdb-row.component.spec';
import { TypeId } from '@hcworkspace/ecui/estimates/feature';

describe('LabEqDbTableComponent', () => {
  let component: LabEqDbTableComponent;
  let fixture: ComponentFixture<LabEqDbTableComponent>;

  beforeEach(waitForAsync(() => {
    const LabEqDbFacadeStub = <any>{
      get allLabEqDbs$() {
        return of([]);
      },
      get loaded$() {
        return of(true);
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
      editLabEqDb: () => {},
      loadAllLabEqDbs: () => {},
      clearDeletedLabEqDb: () => {},
      clearRestoredLabEqDb: () => {},
      clearLabEqDb: () => {},
      deleteLabEqDb: () => {},
      duplicateLabEqDb: () => {},
      restoreLabEqDb: () => {},
      clearDuplicatedLabEqDb: () => {},
      clearCreatedLabEqDb: () => {}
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

    TestBed.configureTestingModule({
      declarations: [LabEqDbTableComponent, LabEqDbRowComponent, BsComponentModalComponent ],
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
        { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/LabEqDbs' } },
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
    fixture = TestBed.createComponent(LabEqDbTableComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    let allLabEqDbDtos = [];

    // tslint:disable: no-bitwise
    //All LabEqDb
    let labEqDb = new LabEqDbDto();
    labEqDb.id = '1';
    labEqDb.name = 'Test 1';
    allLabEqDbDtos.push(labEqDb);

    labEqDb = new LabEqDbDto();
    labEqDb.id = '2';
    labEqDb.name = 'Test 2';
    allLabEqDbDtos.push(labEqDb);

    component.allLabEqDbs = allLabEqDbDtos;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should onSelectRow', () => {
    component.onSelectRow("1");
    expect(component.selectedLabEqDbId).toBe("1");
  });

  it('should addLabEqDb', () => {
    expect(component.allLabEqDbs.length).toBe(2);
    component.addLabEqDb("");
    expect(component.allLabEqDbs.length).toBe(2);
    component.addLabEqDb("Test 1");
    expect(component.allLabEqDbs.length).toBe(2);
    component.addLabEqDb("Test 3");
    expect(component.allLabEqDbs.length).toBe(3);
  });

  it('should onChanged', () => {
    const change = new TrackableChangeUpdate("1", "1", TypeId.LabEqDatabase, nameof<LabEqDbDto>("name"), component.allLabEqDbs[0].name, "Different");
    component.onChanged(change);
  });

  it('should editSelectedLabEqDb', () => {
    component.selectedLabEqDbId = "1";
    component.editSelectedLabEqDb();
  });

  it('should deleteSelectedLabEqDb', () => {
    component.selectedLabEqDbId = "1";
    component.deleteSelectedLabEqDb();
    expect(component.addLabEqDb.length).toBe(1);
  });

  it('should duplicateSelectedLabEqDb', () => {
    component.selectedLabEqDbId = "1";
    component.duplicateSelectedLabEqDb();
  });

  it('should onNewLabEqDbOK', () => {
    component.onNewLabEqDbOK();
    expect(component.allLabEqDbs.length).toBe(2);
    const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
    input.value = "New Db";
    component.onNewLabEqDbOK();
    expect(component.allLabEqDbs.length).toBe(3);
  });

  it('should onNewLabEqDbCancel', () => {
    component.onNewLabEqDbCancel();
  });
});