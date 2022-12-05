// import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
// import { LabEqDbTableComponent } from './labeqdb.component';
// import { LabEqDbRowComponent } from '../../components/labeqdbrow/labeqdb-row.component';
// import { RouterTestingModule } from '@angular/router/testing';
// import { FormsModule } from '@angular/forms';
// import { HttpClientModule } from '@angular/common/http';
// import { StoreModule } from '@ngrx/store';
// import { Store } from '@ngrx/store';
// import { of } from 'rxjs';
// // tslint:disable-next-line: nx-enforce-module-boundaries
// import { LabEqDbDto, LabEqDbService, LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
// import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
// import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
// import { ChangeDetectorRef } from '@angular/core';
// import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
// import {
//   SnackbarService,
//   TextInputComponent,
//   SnackbarEntryMessageType,
//   SnackbarEntryActionType,
//   SnackbarEntry,
//   PrimaryButtonComponent,
//   BreadcrumbComponent,
//   ComboTitleComponent,
//   SpinnerComponent,
//   BsSimpleModalComponent,
//   TextInputErrorComponent,
//   MoreMenuComponent,
//   BsComponentModalComponent,
//   IconButtonComponent,
// } from '@hcworkspace/ecui/ui-common';
// import { nameof, TrackableChangeUpdate, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
// import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
// import { MockComponent } from 'ng-mocks';
// import { NavigationFacade } from '@hcworkspace/shared/application/shell/data-access';
// import { TypeId } from '@hcworkspace/ecui/shared/estimates/feature';
// import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
// import { LabEqRateTableComponent } from '../labeqratetable/labeqratetable.component';

// // describe('LabEqDbTableComponent', () => {
// //   let component: LabEqDbTableComponent;
// //   let fixture: ComponentFixture<LabEqDbTableComponent>;

// //   beforeEach(waitForAsync(() => {
// //     const LabEqDbFacadeStub = <any>{
// //       get allLabEqDbs$() {
// //         return of([]);
// //       },
// //       get loaded$() {
// //         return of(true);
// //       },
// //       get restoredLabEqDb$() {
// //         return of(undefined);
// //       },
// //       get deletedLabEqDb$() {
// //         return of(undefined);
// //       },
// //       get duplicatedLabEqDbId$() {
// //         return of(undefined);
// //       },
// //       get updateError$() {
// //         return of(undefined);
// //       },
// //       get createdId$() {
// //         return of(undefined);
// //       },
// //       get getCreated$() {
// //         return of(undefined);
// //       },
// //       get getUpdated$() {
// //         return of(undefined);
// //       },
// //       get getDuplicatedLabEqDb$() {
// //         return of(undefined);
// //       },
// //       get restoredLabEqDbId$() {
// //         return of(undefined);
// //       },
// //       updateLabEqDb: () => {},
// //       loadAllLabEqDbs: (labEqType: LabEqType) => {},
// //       clearDeletedLabEqDb: () => {},
// //       clearRestoredLabEqDb: () => {},
// //       clearLabEqDb: () => {},
// //       deleteLabEqDb: () => {},
// //       duplicateLabEqDb: () => {},
// //       restoreLabEqDb: () => {},
// //       clearDuplicatedLabEqDb: () => {},
// //       clearCreatedLabEqDb: () => {}
// //     };

// //     const snackBarServiceStub = <any>{
// //       show() {},
// //       clearEntry() {}
// //     };

// //     const navigationFacadeStub = {
// //       get isSidebarExpanded$() {
// //         return of(true);
// //       },
// //     };

// //     const licenseFacadeStub = {
// //       get featureFlagData$() { return of({ Twine_LaborRate: true }) },
// //       get flagsLoaded$() { return of(true) }
// //     };
    
// //     TestBed.configureTestingModule({
// //       declarations: [LabEqDbTableComponent, LabEqDbRowComponent, 
// //         TextInputComponent, IconButtonComponent, SpinnerComponent, PrimaryButtonComponent, 
// //         BsComponentModalComponent ],
// //       imports: [
// //         UtilsCommonModule,
// //         RouterTestingModule.withRoutes([
// //           { path: 'labor/tables/1', component: LabEqDbTableComponent }
// //         ]),
// //         MatIconModule,
// //         FormsModule,
// //         HttpClientModule,
// //         TranslocoTestingModule,
// //         TranslocoLocaleModule.init(),
// //         StoreModule.forRoot({})
// //       ],
// //       providers: [
// //         { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
// //         { provide: Store },
// //         { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
// //         { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
// //         { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: 'http://localhost:49792/labeqdbs' } },
// //         { provide: SnackbarService, useFactory: () => snackBarServiceStub },
// //         { provide: NavigationFacade, useFactory: () =>  navigationFacadeStub }
// //       ]
// //     }).overrideModule(MatIconModule, {
// //       remove: {
// //          declarations: [MatIcon],
// //          exports: [MatIcon]
// //       },
// //       add: {
// //           declarations: [MockMatIconComponent],
// //           exports: [MockMatIconComponent]
// //      }
// //      }).compileComponents();
// //   }));

//     TestBed.configureTestingModule({
//       declarations: [
//         LabEqDbTableComponent,
//         LabEqDbRowComponent,
//         TextInputComponent,
//         IconButtonComponent,
//         SpinnerComponent,
//         PrimaryButtonComponent,
//         BsComponentModalComponent,
//       ],
//       imports: [
//         UtilsCommonModule,
//         RouterTestingModule.withRoutes([{ path: 'labor/tables/1', component: LabEqDbTableComponent }]),
//         FormsModule,
//         HttpClientModule,
//         TranslocoTestingModule,
//         TranslocoLocaleModule.init(),
//         StoreModule.forRoot({}),
//       ],
//       providers: [
//         { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
//         { provide: Store },
//         { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
//         { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
//         { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: 'http://localhost:49792/labeqdbs' } },
//         { provide: SnackbarService, useFactory: () => snackBarServiceStub },
//         { provide: NavigationFacade, useFactory: () =>  navigationFacadeStub }
//       ]
//     }).compileComponents();
//   }));

// //     fixture.detectChanges();

// //     let allLabEqDbDtos = [];

// //     // tslint:disable: no-bitwise
// //     //All LabEqDb
// //     let labEqDb = new LabEqDbDto();
// //     labEqDb.id = '1';
// //     labEqDb.name = 'Test 1';
// //     allLabEqDbDtos.push(labEqDb);

// //     labEqDb = new LabEqDbDto();
// //     labEqDb.id = '2';
// //     labEqDb.name = 'Test 2';
// //     allLabEqDbDtos.push(labEqDb);

// //     component.allLabEqDbs = allLabEqDbDtos;
// //     // component.matchCase = false;
// //     // component.matchWholeWord = false;

// //     fixture.detectChanges();
// //   });

// //   it('should create', () => {
// //     expect(component).toBeTruthy();
// //   });

// //   it('should onSelectRow', () => {
// //     component.onSelectRow("1");
// //     expect(component.selectedLabEqDbId).toBe("1");
// //   });

// //   it('should addLabEqDb', () => {
// //     expect(component.allLabEqDbs.length).toBe(2);
// //     component.addLabEqDb("");
// //     expect(component.allLabEqDbs.length).toBe(2);
// //     component.addLabEqDb("Test 1");
// //     expect(component.allLabEqDbs.length).toBe(2);
// //     component.addLabEqDb("Test 3");
// //     expect(component.allLabEqDbs.length).toBe(3);
// //   });

// //   it('should onChanged', () => {
// //     const change = new TrackableChangeUpdate("1", "1", TypeId.LabEqDatabase, nameof<LabEqDbDto>("name"), component.allLabEqDbs[0].name, "Different");
// //     component.onRenameLabEq(change);
// //   });

// //   it('should editSelectedLabEqDb', () => {
// //     component.selectedLabEqDbId = "1";
// //     component.editSelectedLabEqDb();
// //   });

// //   it('should deleteSelectedLabEqDb from the top', () => {
// //     component.selectedLabEqDbId = "1";
// //     component.deleteSelectedLabEqDb();
// //     expect(component.allLabEqDbs.length).toBe(1);
// //     component.deleteSelectedLabEqDb();
// //     expect(component.allLabEqDbs.length).toBe(0);
// //   });

// //   it('should deleteSelectedLabEqDb from the bottom', () => {
// //     component.selectedLabEqDbId = "2";
// //     component.deleteSelectedLabEqDb();
// //     expect(component.allLabEqDbs.length).toBe(1);
// //     component.deleteSelectedLabEqDb();
// //     expect(component.allLabEqDbs.length).toBe(0);
// //   });

// //   it('should duplicateSelectedLabEqDb', () => {
// //     component.selectedLabEqDbId = "1";
// //     component.duplicateSelectedLabEqDb();
// //   });

// //   it('should onNewLabEqDbOK', () => {
// //     component.onNewLabEqDbOK();
// //     expect(component.allLabEqDbs.length).toBe(2);
// //     const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
// //     input.value = "New Db";
// //     component.onNewLabEqDbOK();
// //     expect(component.allLabEqDbs.length).toBe(3);
// //   });

// //   it('should onNewLabEqDbCancel', () => {
// //     component.onNewLabEqDbCancel();
// //   });

// //   // it('should showFind', () => {
// //   //   component.toggleFind();
// //   //   fixture.detectChanges();
// //   //   component.ngOnInit();
// //   //   expect(component.findTextInput).toBeTruthy();
// //   // });

// //   it('should onCloseKeyDown', () => {
// //     const onNewLabEqDbCancel = spyOn(component, "onNewLabEqDbCancel");
// //     const event = new KeyboardEvent("keydown", {key: "Enter"});
// //     component.onNewLabEqCloseKeyDown(event);
// //     expect(onNewLabEqDbCancel).toHaveBeenCalled();
// //   });

// //   it('should onNewLabEqNameKeyDown Enter', () => {
// //     const onNewLabEqDbOK = spyOn(component, "onNewLabEqDbOK");
// //     const event = new KeyboardEvent("keydown", {key: "Enter"});
// //     component.onNewLabEqNameKeyDown(event);
// //     expect(onNewLabEqDbOK).toHaveBeenCalled();
// //   });

// //   it('should onNewLabEqNameKeyDown Escape', () => {
// //     const onNewLabEqDbCancel = spyOn(component, "onNewLabEqDbCancel");
// //     const event = new KeyboardEvent("keydown", {key: "Escape"});
// //     component.onNewLabEqNameKeyDown(event);
// //     expect(onNewLabEqDbCancel).toHaveBeenCalled();
// //   });

// //   it('should onClick', () => {
// //     component.selectedLabEqDbId = "1";
// //     component.onClick();
// //     expect(component.selectedLabEqDbId).toBeUndefined();
// //   });

// //   it('should doFindNext', () => {
// //     const findState = component.findState;
// //     component.selectedLabEqDbId = "1";
// //     findState.doFindNext("Tes");
// //     expect(component.selectedLabEqDbId).toBe("2");
// //     findState.doFindNext("Tes");
// //     expect(component.selectedLabEqDbId).toBe("1");

// //     findState.matchWholeWord = true;
// //     findState.doFindNext();
// //     expect(component.selectedLabEqDbId).toBe("1");

// //     findState.doFindNext("Test");
// //     expect(component.selectedLabEqDbId).toBe("2");

// //     findState.matchWholeWord = true;
// //     findState.matchCase = true;
// //     findState.doFindNext("test");
// //     expect(component.selectedLabEqDbId).toBe("2");

// //     findState.matchWholeWord = false;
// //     findState.matchCase = true;
// //     findState.doFindNext("test");
// //     expect(component.selectedLabEqDbId).toBe("2");

// //     findState.matchWholeWord = false;
// //     findState.matchCase = false;
// //     findState.doFindNext("test");
// //     expect(component.selectedLabEqDbId).toBe("1");

// //     findState.matchWholeWord = true;
// //     findState.matchCase = false;
// //     findState.doFindNext("2");
// //     expect(component.selectedLabEqDbId).toBe("2");

// //     findState.doFindNext("");
// //     expect(component.selectedLabEqDbId).toBe("2");

// //     component.selectedLabEqDbId = undefined;
// //     findState.doFindNext("Test");
// //     expect(component.selectedLabEqDbId).toBe("2");

// //     component.selectedLabEqDbId = undefined;
// //     component.allLabEqDbs = undefined;
// //     findState.doFindNext("Test");
// //     expect(component.selectedLabEqDbId).toBe(undefined);

// //     component.selectedLabEqDbId = undefined;
// //     component.allLabEqDbs = undefined;
// //     findState.doFindNext("Test");
// //     expect(component.selectedLabEqDbId).toBe(undefined);
// //   });

// //   it('should doFindPrevious', () => {
// //     const findState = component.findState;
// //     component.selectedLabEqDbId = "2";
// //     findState.doFindPrevious("Tes");
// //     expect(component.selectedLabEqDbId).toBe("1");
// //     findState.doFindPrevious("Tes");
// //     expect(component.selectedLabEqDbId).toBe("2");

// //     findState.matchWholeWord = true;
// //     findState.doFindPrevious("Tes");
// //     expect(component.selectedLabEqDbId).toBe("2");

// //     findState.doFindPrevious("Test");
// //     expect(component.selectedLabEqDbId).toBe("1");

// //     findState.matchWholeWord = true;
// //     findState.matchCase = true;
// //     findState.doFindPrevious("test");
// //     expect(component.selectedLabEqDbId).toBe("1");

// //     findState.matchWholeWord = false;
// //     findState.matchCase = true;
// //     findState.doFindPrevious("test");
// //     expect(component.selectedLabEqDbId).toBe("1");

// //     findState.matchWholeWord = false;
// //     findState.matchCase = false;
// //     findState.doFindPrevious("test");
// //     expect(component.selectedLabEqDbId).toBe("2");

// //     findState.matchWholeWord = true;
// //     findState.matchCase = false;
// //     findState.doFindPrevious("1");
// //     expect(component.selectedLabEqDbId).toBe("1");

// //     findState.doFindPrevious("");
// //     expect(component.selectedLabEqDbId).toBe("1");

// //     component.selectedLabEqDbId = undefined;
// //     findState.doFindPrevious("Test");
// //     expect(component.selectedLabEqDbId).toBe("1");

// //     component.selectedLabEqDbId = undefined;
// //     component.allLabEqDbs = undefined;
// //     findState.doFindPrevious("Test");
// //     expect(component.selectedLabEqDbId).toBe(undefined);

// //     component.selectedLabEqDbId = undefined;
// //     component.allLabEqDbs = undefined;
// //     findState.doFindPrevious("Test");
// //     expect(component.selectedLabEqDbId).toBe(undefined);
// //   });

// //   it('should findTextOnKeyDown Enter', () => {
// //     const findState = component.findState;
// //     findState.findIsExpanded = true;
// //     fixture.detectChanges();
// //     //expect(component.findTextInput).toBeTruthy();
// //     const doFindNext = spyOn(findState, "executeFindCommand").and.callThrough();
// //     findState.findLogic.value = "Test";
// //     const event = new KeyboardEvent("keyup", {key: KeyboardEventKey.Enter});
// //     findState.findTextOnKeyDown(event);
// //     expect(doFindNext).toHaveBeenCalled();
// //     expect(component.selectedLabEqDbId).toBe("2");
// //   });

// //   it('should findTextOnKeyDown F3', () => {
// //     const findState = component.findState;
// //     const doFindNext = spyOn(findState, "executeFindCommand");
// //     findState.findIsExpanded = true;
// //     fixture.detectChanges();
// //     findState.findLogic.value = "Test";
// //     const event = new KeyboardEvent("keyup", {key: KeyboardEventKey.F3});
// //     findState.findTextOnKeyDown(event);
// //     expect(doFindNext).toHaveBeenCalled();
// //   });

// //   it('should findTextOnKeyDown shift+F3', () => {
// //     const findState = component.findState;
// //     const doFindPrevious = spyOn(findState, "executeFindCommand");
// //     findState.findIsExpanded = true;
// //     fixture.detectChanges();
// //     findState.findLogic.value = "Test";
// //     const event = new KeyboardEvent("keyup", {key: KeyboardEventKey.Enter, shiftKey: true});
// //     findState.findTextOnKeyDown(event);
// //     expect(doFindPrevious).toHaveBeenCalled();
// //   });

// //   // it('should onShowCreateModal', () => {
// //   //   component.onShowCreateModal();
// //   //   const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
// //   //   const focused = document.activeElement;
// //   //   expect(input.id === focused.id).toBe(true);
// //   // });

// //   // it('should onChangeNewLabEqDbName', () => {
// //   //   component.onShowCreateModal();
// //   //   const input = document.getElementById("new-labeqdb-name-input") as HTMLInputElement;
// //   //   const errordiv = document.getElementById("new-labeqdb-name-input-error") as HTMLElement;

// //   //   input.value = "Test 1";
// //   //   component.onChangeNewLabEqDbName();
// //   //   let error = errordiv.innerText;
// //   //   expect(error.length > 0).toBe(true);

// //   //   input.value = "Test 3";
// //   //   component.onChangeNewLabEqDbName();
// //   //   error = errordiv.innerText;
// //   //   expect(error.length > 0).toBe(false);
// //   // });
// // });