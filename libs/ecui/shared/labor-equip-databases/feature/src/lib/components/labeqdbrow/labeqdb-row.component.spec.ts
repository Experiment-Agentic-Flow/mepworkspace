// // import { async, ComponentFixture, TestBed } from '@angular/core/testing';

// import { LabEqDbRowComponent } from './labeqdb-row.component';
// import { RouterTestingModule } from '@angular/router/testing';
// import { FormsModule } from '@angular/forms';
// import { HttpClientModule } from '@angular/common/http';
// import { of, throwError } from 'rxjs';
// import { Store, StoreModule } from '@ngrx/store';
// import { LabEqDbTableComponent } from '../../containers/labeqdb/labeqdb.component';
// import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
// import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
// import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
// import { LabEqDbDto, LabEqDbsFacade, LaborEquipDatabasesConfig, LabEqDbService } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
// import { MoreMenuComponent, DropdownItem, MoreKeys, TextInputComponent, TextInputLogic, BsSimpleModalComponent, BsComboBoxComponent, PrimaryButtonComponent, TextInputErrorComponent, UiCommonModule } from '@hcworkspace/ecui/ui-common';
// import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
// import { Component, ElementRef, Input } from '@angular/core';
// import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';
// import { LabEqDbRowComponent } from './labeqdb-row.component';
// import { RouterTestingModule } from '@angular/router/testing';
// import { FormsModule } from '@angular/forms';
// import { HttpClientModule } from '@angular/common/http';
// import { of, throwError } from 'rxjs';
// import { Store, StoreModule } from '@ngrx/store';
// import { LabEqDbTableComponent } from '../../containers/labeqdb/labeqdb.component';
// import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
// import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
// import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
// import { LabEqDbDto, LabEqDbsFacade, LaborEquipDatabasesConfig, LabEqDbService } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
// import { MoreMenuComponent, DropdownItem, MoreKeys, TextInputComponent, TextInputLogic, BsSimpleModalComponent, BsComboBoxComponent, PrimaryButtonComponent, TextInputErrorComponent, UiCommonModule } from '@hcworkspace/ecui/ui-common';
// import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
// import { Component, ElementRef, Input } from '@angular/core';
// import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';

// describe('LabEqDbRowComponent', () => {
//   let component: LabEqDbRowComponent;
//   let fixture: ComponentFixture<LabEqDbRowComponent>;
// //   let LabEqDbService: LabEqDbService;
// describe('LabEqDbRowComponent', () => {
//   let component: LabEqDbRowComponent;
//   let fixture: ComponentFixture<LabEqDbRowComponent>;
//   let LabEqDbService: LabEqDbService;

// //   beforeEach(async(() => {
// //     const labEqDbFacadeStub = <any>{
// //       get allLabEqDbs$() {
// //         return of([]);
// //       },
// //       get createdId$() {
// //         return of([]);
// //       },
// //       get error$() {
// //         return of([]);
// //       },
// //       get updateError$() {
// //         return of([]);
// //       },
// //       get duplicatedLabEqDbId$() {
// //         return of([]);
// //       },
// //       loadAllLabEqDbs(labEqType: LabEqType) {},
// //       createLabEqDb: () => {},
// //       updateLabEqDb: () => {},
// //       clearLabEqDbUpdateError: () => {},
// //       deleteLabEqDb: () => {},
// //       duplicateLabEqDb: () => {},
// //       restoreLabEqDb: () => {},
// //       hardDeleteLabEqDb: () => {}
// //     };

// //     const LabEqDbServiceStub = <any>{
// //       getExisitingLabEqDbData() {
// //         return of([]);
// //       }
// //     };

//     TestBed.configureTestingModule({
//       declarations: [LabEqDbRowComponent, LabEqDbTableComponent, TextInputComponent, FormatDatePipe],
//       imports: [
//         RouterTestingModule,
//         FormsModule,
//         HttpClientModule,
//         UiCommonModule,
//         TranslocoTestingModule,
//         TranslocoLocaleModule.init(),
//         StoreModule.forRoot({})
//       ],
//       providers: [
//         { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
//         { provide: Store },
//         { provide: LabEqDbsFacade, useFactory: () => labEqDbFacadeStub },
//         { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: 'http://localhost:49792/labeqdbs' } },
//         { provide: LabEqDbService, useFactory: () => LabEqDbServiceStub }
//       ]
//     }).compileComponents();
//   }));

// //   beforeEach(() => {
// //     fixture = TestBed.createComponent(LabEqDbRowComponent);
// //     component = fixture.componentInstance;

// //     //labEqDb
// //     let labEqDb = new LabEqDbDto();
// //     labEqDb.id = '1';
// //     labEqDb.name = 'My Labor Database';

// //     component.labEqDb = labEqDb;

// //     // TODO: transloco

// //     fixture.detectChanges();
// //   });

// //   it('should create', () => {
// //     expect(component).toBeTruthy();
// //   });

// //   it('should saveOrUpdate', () => {
// //     const emit = spyOn(component.nameChanged, "emit");
// //     component.nameLogic.value = "New Name";
// //     component.saveOrUpdate();
// //     expect(emit).toHaveBeenCalled();
// //   });

// //   it('should onFocus', () => {
// //     const emit = spyOn(component.rowSelected, "emit");
// //     const event = new Event("focus", {});
// //     component.onFocus(event);
// //     expect(emit).toHaveBeenCalled();
// //   });

// //   it('should onClick', () => {
// //     const emit = spyOn(component.rowSelected, "emit");
// //     const event = new MouseEvent("click", {});
// //     component.onClick(event);
// //     expect(emit).toHaveBeenCalled();
// //   });

// // });
