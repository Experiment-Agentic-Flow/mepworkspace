import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Store, StoreModule } from '@ngrx/store';

import { ViewCostLibrariesComponent } from './viewcostlibraries.component';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { of, throwError } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { BsConfirmModalComponent, KeyboardEventKey, SnackbarService, MoreMenuComponent, TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
import { FormatDatePipe } from '@hcworkspace/ecui/utils-common';
import { MockComponent } from 'ng-mocks';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

// Share w/ others
export const costLibrariesFacadeStub = <any>{
  get allCostlibraries$() {
    return of([]);
  },
  get updatedLibrary$() {
    return of();
  },
  get deletedLibrary$() {
    return of([]);
  },
  get error$() {
    return of("error");
  },
  get loadError$() {
    return of("error");
  },
  get deleteError$() {
    return of("error");
  },
  get updateError$() {
    return of("error");
  },
  get loaded$() {
    return of(true);
  },
  updateCostLibrary: () => { },
  deleteCostLibrary: () => { },
  loadAll() { },
  clearDeletedLibrary() { },
  clearCostLibraryError() { }
};

const routerMock = {
  navigate: () => { },
};

describe('ViewCostLibrariesComponent', () => {
  let component: ViewCostLibrariesComponent;
  let fixture: ComponentFixture<ViewCostLibrariesComponent>;
  let library: CostLibraryDto;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [
        ViewCostLibrariesComponent,
        MockComponent(MoreMenuComponent),
        BsConfirmModalComponent,
        TextInputErrorComponent
      ],
      imports: [
        FormatDatePipe,
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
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
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: Router, useFactory: () => routerMock },
        WbsLoadSaveServiceStub.provide(),
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewCostLibrariesComponent);
    component = fixture.componentInstance;
    library = {
      name: null,
      id: '123',
      isOnline: false,
    };
    fixture.detectChanges();
  });

  afterEach(() => {
    library = null;
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should assign systemwbses observables.', () => { // COVERAGE_ONLY
      const costlibrariesFacadeStub = TestBed.inject(CostLibrariesFacade);
      const costLibrary: CostLibraryDto[] = [
        { id: '1', isOnline: true, name: 'cost1' },
        { id: '2', isOnline: true, name: 'cost2' },
      ];
      spyOnProperty(costlibrariesFacadeStub, 'allCostlibraries$').and.returnValue(of(costLibrary) as any);
      spyOn(costlibrariesFacadeStub, 'clearCostLibraryError').and.callThrough();

      const testFixture = TestBed.createComponent(ViewCostLibrariesComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();
      expect(subject.newCostLibraries$).toBeTruthy();
    });

    it('should assign systemwbses observables.', () => { // COVERAGE_ONLY
      const costlibrariesFacadeStub = TestBed.inject(CostLibrariesFacade);
      const costLibrary: CostLibraryDto[] = [
        { id: '1', isOnline: true, name: 'Sample Cost Library' },
        { id: '2', isOnline: true, name: 'cost2' },
      ];
      spyOnProperty(costlibrariesFacadeStub, 'allCostlibraries$').and.returnValue(of(costLibrary) as any);
      spyOnProperty(costlibrariesFacadeStub, 'loadError$').and.returnValue(of(undefined));

      const testFixture = TestBed.createComponent(ViewCostLibrariesComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();
      expect(subject.newCostLibraries$).toBeTruthy();
    });

    it('should assign systemwbses observables.', () => { // COVERAGE_ONLY
      const costlibrariesFacadeStub = TestBed.inject(CostLibrariesFacade);
      const costLibrary: CostLibraryDto[] = [
        { id: '1', isOnline: true, name: 'cost1' },
        { id: '2', isOnline: true, name: 'Sample Cost Library' },
      ];
      spyOnProperty(costlibrariesFacadeStub, 'allCostlibraries$').and.returnValue(of(costLibrary) as any);
      spyOnProperty(costlibrariesFacadeStub, 'deletedLibrary$').and.returnValue(of(undefined));
      spyOnProperty(costlibrariesFacadeStub, 'deleteError$').and.returnValue(of(undefined));
      spyOnProperty(costlibrariesFacadeStub, 'updateError$').and.returnValue(of(undefined));

      const testFixture = TestBed.createComponent(ViewCostLibrariesComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();
      expect(subject.newCostLibraries$).toBeTruthy();
    });

    it('should assign systemwbses observables.', () => { // COVERAGE_ONLY
      const costlibrariesFacadeStub = TestBed.inject(CostLibrariesFacade);
      spyOnProperty(costlibrariesFacadeStub, 'allCostlibraries$').and.returnValue(throwError('error'));

      const testFixture = TestBed.createComponent(ViewCostLibrariesComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();
      expect(subject.newCostLibraries$).toBeTruthy();
    });

    //TODO: fix it
    xit('should validate errors', () => { // COVERAGE_ONLY
      spyOnProperty(TestBed.inject(CostLibrariesFacade), 'error$').and.returnValue(throwError('error') as any);
      const snackbarService = TestBed.inject(SnackbarService);
      const spy = spyOn(snackbarService, 'show');
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();

      spyOnProperty(TestBed.inject(CostLibrariesFacade), 'deleteError$').and.returnValue(throwError('error') as any);
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();

      spyOnProperty(TestBed.inject(CostLibrariesFacade), 'updateError$').and.returnValue(throwError('error') as any);
      component.ngOnInit();
      expect(component.showSnackbar).toBeTruthy();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('getMoreItems', () => {
    it('should display more menu items', () => { // COVERAGE_ONLY
      component.getMoreItems(library);
      fixture.detectChanges();
      expect(component.moreMenuItems).toBeTruthy();

      library.isOnline = true;
      component.getMoreItems(library);
      fixture.detectChanges();
      expect(component.moreMenuItems).toBeTruthy();
    });
  });

  describe('moreClicked', () => {
    it('should call updateCostLibrary with correct id and update isOnline when enabling library sharing', () => {
      const costLibrariesFacade = TestBed.inject(CostLibrariesFacade);
      const updateSpy = spyOn(costLibrariesFacade, 'updateCostLibrary');
      const onlineLibrary: CostLibraryDto = { ...library, isOnline: true };
      spyOnProperty(costLibrariesFacade, 'updatedLibrary$').and.returnValue(of(onlineLibrary) as any);

      component.costLibraryCollection = [library];
      component.moreClicked('Enable Library Sharing', library);
      fixture.detectChanges();

      expect(updateSpy).toHaveBeenCalledWith(library.id, jasmine.any(JsonPatch));
      expect(library.isOnline).toBeTrue();
    });

    it('should call updateCostLibrary with correct id and update isOnline when disabling library sharing', () => {
      const costLibrariesFacade = TestBed.inject(CostLibrariesFacade);
      const updateSpy = spyOn(costLibrariesFacade, 'updateCostLibrary');
      library.isOnline = true;
      const offlineLibrary: CostLibraryDto = { ...library, isOnline: false };
      spyOnProperty(costLibrariesFacade, 'updatedLibrary$').and.returnValue(of(offlineLibrary) as any);

      component.costLibraryCollection = [library];
      component.moreClicked('Disable Library Sharing', library);
      fixture.detectChanges();

      expect(updateSpy).toHaveBeenCalledWith(library.id, jasmine.any(JsonPatch));
      expect(library.isOnline).toBeFalse();
    });

    it('should not update isOnline when updatedLibrary emits a library with a different id', () => {
      const costLibrariesFacade = TestBed.inject(CostLibrariesFacade);
      spyOn(costLibrariesFacade, 'updateCostLibrary');
      const differentLibrary: CostLibraryDto = { id: '999', isOnline: true, name: 'other' };
      spyOnProperty(costLibrariesFacade, 'updatedLibrary$').and.returnValue(of(differentLibrary) as any);

      component.costLibraryCollection = [library];
      const originalIsOnline = library.isOnline;
      component.moreClicked('Enable Library Sharing', library);
      fixture.detectChanges();

      expect(library.isOnline).toEqual(originalIsOnline);
    });

    it('should set deleteCostLibraryDto and call showDeletePopup when delete key is clicked', () => {
      component.costLibraryDeleteConfirmModal = new BsConfirmModalComponent();
      component.moreClicked('delete', library);
      fixture.detectChanges();

      expect(component.deleteCostLibraryDto).toEqual(library);
    });

    it('should change status flag', () => { // COVERAGE_ONLY
      library.isOnline = true;
      component.moreClicked('Enable Library Sharing', library);
      expect(component.showSnackbar).toBeTruthy();

      library.isOnline = false;
      component.moreClicked('Disable Library Sharing', library);
      expect(component.showSnackbar).toBeTruthy();
    });
  });

  describe('showDeletePopup', () => {
    it('should set deleteCostLibraryDto to the library and show the confirmation modal', () => {
      component.costLibraryDeleteConfirmModal = new BsConfirmModalComponent();
      const showSpy = spyOn(component.costLibraryDeleteConfirmModal, 'show');

      component.showDeletePopup(library);
      fixture.detectChanges();

      expect(component.deleteCostLibraryDto).toEqual(library);
      expect(showSpy).toHaveBeenCalled();
    });
  });

  describe('showCostLibraryDeleteConfirmModal', () => {
    it('should do nothing when costLibraryDeleteConfirmModal is undefined', () => {
      component.costLibraryDeleteConfirmModal = undefined;
      expect(() => component.showCostLibraryDeleteConfirmModal()).not.toThrow();
    });

    it('should call init and show on the modal when costLibraryDeleteConfirmModal is set', () => {
      component.costLibraryDeleteConfirmModal = new BsConfirmModalComponent();
      const initSpy = spyOn(component.costLibraryDeleteConfirmModal, 'init').and.callThrough();
      const showSpy = spyOn(component.costLibraryDeleteConfirmModal, 'show');

      component.showCostLibraryDeleteConfirmModal();
      fixture.detectChanges();

      expect(initSpy).toHaveBeenCalled();
      expect(showSpy).toHaveBeenCalled();
      expect(component.costLibraryDeleteConfirmModal.validatorBlur({ value: '' })).toBeTruthy();
    });
  });

  describe('onTabCostLibraryNavigation', () => {
    it('should navigate to the cost library page when Enter key is pressed', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.onTabCostLibraryNavigation({ key: KeyboardEventKey.Enter } as KeyboardEvent, library);
      fixture.detectChanges();

      expect(routerSpy).toHaveBeenCalledWith([`/libraries/costs/${library.id}`]);
    });

    it('should navigate to the cost library page when Space key is pressed', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.onTabCostLibraryNavigation({ key: KeyboardEventKey.Space } as KeyboardEvent, library);
      fixture.detectChanges();

      expect(routerSpy).toHaveBeenCalledWith([`/libraries/costs/${library.id}`]);
    });

    it('should not navigate when a key other than Enter or Space is pressed', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.onTabCostLibraryNavigation({ key: KeyboardEventKey.Tab } as KeyboardEvent, library);
      fixture.detectChanges();

      expect(routerSpy).not.toHaveBeenCalled();
    });
  });

  describe('confirmOk', () => {
    it('should not call deleteCostLibrary when deleteCostLibraryDto is undefined', () => {
      const costLibrariesFacade = TestBed.inject(CostLibrariesFacade);
      const deleteSpy = spyOn(costLibrariesFacade, 'deleteCostLibrary');
      spyOn(component.loaderStatus, 'emit');

      component.deleteCostLibraryDto = undefined;
      component.confirmOk();

      expect(deleteSpy).not.toHaveBeenCalled();
      expect(component.loaderStatus.emit).not.toHaveBeenCalled();
    });

    it('should call deleteCostLibrary with the library id and reset deleteCostLibraryDto when deleteCostLibraryDto is set', () => {
      const costLibrariesFacade = TestBed.inject(CostLibrariesFacade);
      const deleteSpy = spyOn(costLibrariesFacade, 'deleteCostLibrary');
      spyOn(component.loaderStatus, 'emit');

      component.deleteCostLibraryDto = library;
      fixture.detectChanges();
      component.confirmOk();

      expect(deleteSpy).toHaveBeenCalledWith(library.id);
      expect(component.deleteCostLibraryDto).toBeNull();
      expect(component.loaderStatus.emit).toHaveBeenCalledWith({ showLoader: true, showAlert: false });
    });
  });

  describe('confirmCancel', () => {
    it('should call confirmCancel() after clicking CANCEL button in delete confirmation modal', () => {
      component.confirmCancel();
      expect(component.deleteCostLibraryDto).toEqual(null);
    });
  });
});
