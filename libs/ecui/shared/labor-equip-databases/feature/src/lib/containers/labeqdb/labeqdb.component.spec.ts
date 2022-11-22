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
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqDbDto, LabEqDbService, LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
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
  IconButtonComponent,
} from '@hcworkspace/ecui/ui-common';
import { nameof, TrackableChangeUpdate, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MockComponent } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/application/shell/data-access';
import { MockMatIconComponent } from '../../components/labeqdbrow/labeqdb-row.component.spec';
import { TypeId } from '@hcworkspace/ecui/shared/estimates/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LabEqRateTableComponent } from '../labeqratetable/labeqratetable.component';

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
      UpdateLabEqDb: () => {},
      loadAllLabEqDbs: () => {},
      clearDeletedLabEqDb: () => {},
      clearRestoredLabEqDb: () => {},
      clearLabEqDb: () => {},
      deleteLabEqDb: () => {},
      duplicateLabEqDb: () => {},
      restoreLabEqDb: () => {},
      clearDuplicatedLabEqDb: () => {},
      clearCreatedLabEqDb: () => {},
    };

    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {},
    };

    const navigationFacadeStub = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };

    const licenseFacadeStub = {
      get featureFlagData$() {
        return of({ Twine_LaborRate: true });
      },
      get flagsLoaded$() {
        return of(true);
      },
    };

    TestBed.configureTestingModule({
      declarations: [
        LabEqDbTableComponent,
        LabEqDbRowComponent,
        TextInputComponent,
        IconButtonComponent,
        SpinnerComponent,
        PrimaryButtonComponent,
        BsComponentModalComponent,
      ],
      imports: [
        UtilsCommonModule,
        RouterTestingModule.withRoutes([{ path: 'labor/tables/1', component: LabEqDbTableComponent }]),
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({}),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
        { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: 'http://localhost:49792/labeqdbs' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
      ],
    })
      .overrideModule(MatIconModule, {
        remove: {
          declarations: [MatIcon],
          exports: [MatIcon],
        },
        add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent],
        },
      })
      .compileComponents();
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
    component.matchCase = false;
    component.matchWholeWord = false;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should onSelectRow', () => {
    component.onSelectRow('1');
    expect(component.selectedLabEqDbId).toBe('1');
  });

  it('should addLabEqDb', () => {
    expect(component.allLabEqDbs.length).toBe(2);
    component.addLabEqDb('');
    expect(component.allLabEqDbs.length).toBe(2);
    component.addLabEqDb('Test 1');
    expect(component.allLabEqDbs.length).toBe(2);
    component.addLabEqDb('Test 3');
    expect(component.allLabEqDbs.length).toBe(3);
  });

  it('should onChanged', () => {
    const change = new TrackableChangeUpdate(
      '1',
      '1',
      TypeId.LabEqDatabase,
      nameof<LabEqDbDto>('name'),
      component.allLabEqDbs[0].name,
      'Different'
    );
    component.onRenameLabEq(change);
  });

  it('should editSelectedLabEqDb', () => {
    component.selectedLabEqDbId = '1';
    component.editSelectedLabEqDb();
  });

  it('should deleteSelectedLabEqDb from the top', () => {
    component.selectedLabEqDbId = '1';
    component.deleteSelectedLabEqDb();
    expect(component.allLabEqDbs.length).toBe(1);
    component.deleteSelectedLabEqDb();
    expect(component.allLabEqDbs.length).toBe(0);
  });

  it('should deleteSelectedLabEqDb from the bottom', () => {
    component.selectedLabEqDbId = '2';
    component.deleteSelectedLabEqDb();
    expect(component.allLabEqDbs.length).toBe(1);
    component.deleteSelectedLabEqDb();
    expect(component.allLabEqDbs.length).toBe(0);
  });

  it('should duplicateSelectedLabEqDb', () => {
    component.selectedLabEqDbId = '1';
    component.duplicateSelectedLabEqDb();
  });

  it('should onNewLabEqDbOK', () => {
    component.onNewLabEqDbOK();
    expect(component.allLabEqDbs.length).toBe(2);
    const input = document.getElementById('new-labeqdb-name-input') as HTMLInputElement;
    input.value = 'New Db';
    component.onNewLabEqDbOK();
    expect(component.allLabEqDbs.length).toBe(3);
  });

  it('should onNewLabEqDbCancel', () => {
    component.onNewLabEqDbCancel();
  });

  it('should showFind', () => {
    component.toggleFind();
    fixture.detectChanges();
    component.ngOnInit();
    expect(component.findTextInput).toBeTruthy();
  });

  it('should onCloseKeyDown', () => {
    const onNewLabEqDbCancel = spyOn(component, 'onNewLabEqDbCancel');
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    component.onNewLabEqCloseKeyDown(event);
    expect(onNewLabEqDbCancel).toHaveBeenCalled();
  });

  it('should onNewLabEqNameKeyDown Enter', () => {
    const onNewLabEqDbOK = spyOn(component, 'onNewLabEqDbOK');
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    component.onNewLabEqNameKeyDown(event);
    expect(onNewLabEqDbOK).toHaveBeenCalled();
  });

  it('should onNewLabEqNameKeyDown Escape', () => {
    const onNewLabEqDbCancel = spyOn(component, 'onNewLabEqDbCancel');
    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    component.onNewLabEqNameKeyDown(event);
    expect(onNewLabEqDbCancel).toHaveBeenCalled();
  });

  it('should onClick', () => {
    component.selectedLabEqDbId = '1';
    component.onClick();
    expect(component.selectedLabEqDbId).toBeUndefined();
  });

  it('should doFindNext', () => {
    component.selectedLabEqDbId = '1';
    component.doFindNext('Tes');
    expect(component.selectedLabEqDbId).toBe('2');
    component.doFindNext('Tes');
    expect(component.selectedLabEqDbId).toBe('1');

    component.matchWholeWord = true;
    component.doFindNext('Tes');
    expect(component.selectedLabEqDbId).toBe('1');

    component.doFindNext('Test');
    expect(component.selectedLabEqDbId).toBe('2');

    component.matchWholeWord = true;
    component.matchCase = true;
    component.doFindNext('test');
    expect(component.selectedLabEqDbId).toBe('2');

    component.matchWholeWord = false;
    component.matchCase = true;
    component.doFindNext('test');
    expect(component.selectedLabEqDbId).toBe('2');

    component.matchWholeWord = false;
    component.matchCase = false;
    component.doFindNext('test');
    expect(component.selectedLabEqDbId).toBe('1');

    component.matchWholeWord = true;
    component.matchCase = false;
    component.doFindNext('2');
    expect(component.selectedLabEqDbId).toBe('2');

    component.doFindNext('');
    expect(component.selectedLabEqDbId).toBe('2');

    component.selectedLabEqDbId = undefined;
    component.doFindNext('Test');
    expect(component.selectedLabEqDbId).toBe('2');

    component.selectedLabEqDbId = undefined;
    component.allLabEqDbs = undefined;
    component.doFindNext('Test');
    expect(component.selectedLabEqDbId).toBe(undefined);

    component.selectedLabEqDbId = undefined;
    component.allLabEqDbs = undefined;
    component.doFindNext('Test');
    expect(component.selectedLabEqDbId).toBe(undefined);
  });

  it('should doFindPrevious', () => {
    component.selectedLabEqDbId = '2';
    component.doFindPrevious('Tes');
    expect(component.selectedLabEqDbId).toBe('1');
    component.doFindPrevious('Tes');
    expect(component.selectedLabEqDbId).toBe('2');

    component.matchWholeWord = true;
    component.doFindPrevious('Tes');
    expect(component.selectedLabEqDbId).toBe('2');

    component.doFindPrevious('Test');
    expect(component.selectedLabEqDbId).toBe('1');

    component.matchWholeWord = true;
    component.matchCase = true;
    component.doFindPrevious('test');
    expect(component.selectedLabEqDbId).toBe('1');

    component.matchWholeWord = false;
    component.matchCase = true;
    component.doFindPrevious('test');
    expect(component.selectedLabEqDbId).toBe('1');

    component.matchWholeWord = false;
    component.matchCase = false;
    component.doFindPrevious('test');
    expect(component.selectedLabEqDbId).toBe('2');

    component.matchWholeWord = true;
    component.matchCase = false;
    component.doFindPrevious('1');
    expect(component.selectedLabEqDbId).toBe('1');

    component.doFindPrevious('');
    expect(component.selectedLabEqDbId).toBe('1');

    component.selectedLabEqDbId = undefined;
    component.doFindPrevious('Test');
    expect(component.selectedLabEqDbId).toBe('1');

    component.selectedLabEqDbId = undefined;
    component.allLabEqDbs = undefined;
    component.doFindPrevious('Test');
    expect(component.selectedLabEqDbId).toBe(undefined);

    component.selectedLabEqDbId = undefined;
    component.allLabEqDbs = undefined;
    component.doFindPrevious('Test');
    expect(component.selectedLabEqDbId).toBe(undefined);
  });

  it('should findTextOnKeyDown Enter', () => {
    component.showFind = true;
    fixture.detectChanges();
    expect(component.findTextInput).toBeTruthy();
    const doFindNext = spyOn(component, 'doFindNext').and.callThrough();
    component.findLogic.value = 'Test';
    const event = new KeyboardEvent('keyup', { key: 'Enter' });
    component.findTextOnKeyDown(event);
    expect(doFindNext).toHaveBeenCalled();
    expect(component.selectedLabEqDbId).toBe('2');
  });

  it('should findTextOnKeyDown F3', () => {
    const doFindNext = spyOn(component, 'doFindNext');
    component.showFind = true;
    fixture.detectChanges();
    component.findLogic.value = 'Test';
    const event = new KeyboardEvent('keyup', { key: 'F3' });
    component.findTextOnKeyDown(event);
    expect(doFindNext).toHaveBeenCalled();
  });

  it('should findTextOnKeyDown shift+F3', () => {
    const doFindPrevious = spyOn(component, 'doFindPrevious');
    component.showFind = true;
    fixture.detectChanges();
    component.findLogic.value = 'Test';
    const event = new KeyboardEvent('keyup', { key: 'Enter', shiftKey: true });
    component.findTextOnKeyDown(event);
    expect(doFindPrevious).toHaveBeenCalled();
  });

  it('should findTextOnKeyDown shift+F3', () => {
    const doFindPrevious = spyOn(component, 'doFindPrevious');
    component.showFind = true;
    fixture.detectChanges();
    component.findLogic.value = 'Test';
    const event = new KeyboardEvent('keyup', { key: 'F3', shiftKey: true });
    component.findTextOnKeyDown(event);
    expect(doFindPrevious).toHaveBeenCalled();
  });

  it('should onFindNext', () => {
    const findTextIn = spyOn(component, 'findTextIn').and.callThrough();
    component.showFind = true;
    fixture.detectChanges();
    component.selectedLabEqDbId = '1';
    component.findLogic.value = 'Test';
    component.onFindNext();
    expect(component.findTextInput).toBeTruthy();
    expect(component.findLogic.value).toBe('Test');
    expect(findTextIn).toHaveBeenCalled();
    expect(component.selectedLabEqDbId).toBe('2');
  });

  it('should onFindPrevious', () => {
    const findTextIn = spyOn(component, 'findTextIn').and.callThrough();
    component.showFind = true;
    fixture.detectChanges();
    component.selectedLabEqDbId = '1';
    component.findLogic.value = 'Test';
    component.onFindPrevious();
    expect(component.findTextInput).toBeTruthy();
    expect(component.findLogic.value).toBe('Test');
    expect(findTextIn).toHaveBeenCalled();
    expect(component.selectedLabEqDbId).toBe('2');
  });

  it('should onmatchcaseClick', () => {
    component.onmatchcaseClick();
    expect(component.matchCase).toBe(true);
    component.onmatchcaseClick();
    expect(component.matchCase).toBe(false);
  });

  it('should onmatchwholewordClick', () => {
    component.onmatchwholewordClick();
    expect(component.matchWholeWord).toBe(true);
    component.onmatchwholewordClick();
    expect(component.matchWholeWord).toBe(false);
  });

  it('should onShowCreateModal', () => {
    component.onShowCreateModal();
    const input = document.getElementById('new-labeqdb-name-input') as HTMLInputElement;
    const focused = document.activeElement;
    expect(input.id === focused.id).toBe(true);
  });

  it('should onChangeNewLabEqDbName', () => {
    component.onShowCreateModal();
    const input = document.getElementById('new-labeqdb-name-input') as HTMLInputElement;
    const errordiv = document.getElementById('new-labeqdb-name-input-error') as HTMLElement;

    input.value = 'Test 1';
    component.onChangeNewLabEqDbName();
    let error = errordiv.innerText;
    expect(error.length > 0).toBe(true);

    input.value = 'Test 3';
    component.onChangeNewLabEqDbName();
    error = errordiv.innerText;
    expect(error.length > 0).toBe(false);
  });
});
