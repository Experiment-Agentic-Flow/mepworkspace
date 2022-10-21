import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Store, StoreModule } from '@ngrx/store';

import { ViewCostLibrariesComponent } from './viewcostlibraries.component';
import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { of, throwError } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { Router } from '@angular/router';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BsConfirmModalComponent, KeyboardEventKey, SnackbarService, MoreMenuComponent, TextInputComponent, PrimaryButtonComponent, TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';
import { MockComponent } from 'ng-mocks';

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
  updateCostLibrary: () => { },
  deleteCostLibrary: () => { },
  loadAll() { },
  clearDeletedLibrary() { },
  clearCostLibraryError() { }
};

export const systemWbsesFacadeStub = <any>{
  get isSystemWbsesLoaded$() {
    return of(true);
  },
};

const routerMock = {
  navigate: () => { },
};

describe(ViewCostLibrariesComponent.name, () => {
  let component: ViewCostLibrariesComponent;
  let fixture: ComponentFixture<ViewCostLibrariesComponent>;
  let library: CostLibraryDto;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [
        ViewCostLibrariesComponent,
        FormatDatePipe,
        MockComponent(MoreMenuComponent),
        BsConfirmModalComponent,
        PrimaryButtonComponent,
        TextInputErrorComponent
      ],
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: Router, useFactory: () => routerMock },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
      ],
    }).compileComponents();
  }));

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

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onInit', () => {
    it('should assign systemwbses observables.', () => {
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

    it('should assign systemwbses observables.', () => {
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

    it('should assign systemwbses observables.', () => {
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

    it('should assign systemwbses observables.', () => {
      const costlibrariesFacadeStub = TestBed.inject(CostLibrariesFacade);
      spyOnProperty(costlibrariesFacadeStub, 'allCostlibraries$').and.returnValue(throwError("error"));

      const testFixture = TestBed.createComponent(ViewCostLibrariesComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();
      expect(subject.newCostLibraries$).toBeTruthy();
    });
  });

  it('should display more menu items', () => {
    component.getMoreItems(library);
    fixture.detectChanges();
    expect(component.moreMenuItems).toBeTruthy();

    library.isOnline = true;
    component.getMoreItems(library);
    fixture.detectChanges();
    expect(component.moreMenuItems).toBeTruthy();
  });

  it('should update status flag', () => {
    const cdto = { id: library.id, IsOnline: library.isOnline };
    const patch = new JsonPatch();
    patch.replace('isOnline', cdto.IsOnline);
    library.isOnline = true;
    const editCostTypeSpy = spyOn(costLibrariesFacadeStub, 'updateCostLibrary').and.callThrough();
    let updatedLibrarySpy = spyOnProperty(costLibrariesFacadeStub, 'updatedLibrary$').and.returnValue(of(library) as any);

    component.moreClicked('Enable Library Sharing', library);
    fixture.detectChanges();
    expect(editCostTypeSpy).toHaveBeenCalled();
    expect(updatedLibrarySpy).toHaveBeenCalled();

    component.costLibraryCollection = [library,
      { id: '1', isOnline: true, name: 'cost1' },
      { id: '2', isOnline: true, name: 'Sample Cost Library' },
    ];
    library.isOnline = false;
    component.moreClicked('Disable Library Sharing', library);
    fixture.detectChanges();
    //  expect(editCostTypeSpy).toHaveBeenCalled();
    expect(updatedLibrarySpy).toHaveBeenCalled();

    const lib = {
      name: null,
      id: '234',
      isOnline: false,
    };
    component.moreClicked('Disable Library Sharing', lib);
    expect(updatedLibrarySpy).toHaveBeenCalled();
    
    updatedLibrarySpy.and.returnValue(of(undefined) as any);
    component.moreClicked('Disable Library Sharing', lib);
    expect(updatedLibrarySpy).toHaveBeenCalled();
  });

  it('should display the delete popup', () => {
    // const elem = document.getElementById("dialog-box") as HTMLElement;
    // expect(elem).toBeNull();

    const spy = spyOn(component, 'showDeletePopup');
    component.moreClicked('delete', library);
    fixture.detectChanges();
    const elem1 = document.getElementById('dialog-box') as HTMLElement;
    expect(elem1).toBeDefined();
    expect(spy).toHaveBeenCalled();
  });

  it('should delete cost library', () => {
    component.costLibraryDeleteConfirmModal = new BsConfirmModalComponent();
    const spy = spyOn(component, 'showCostLibraryDeleteConfirmModal');
    component.showDeletePopup(library);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('should delete cost library 2', () => {
    component.costLibraryDeleteConfirmModal = undefined;
    component.showCostLibraryDeleteConfirmModal();

    component.costLibraryDeleteConfirmModal = new BsConfirmModalComponent();
    component.showCostLibraryDeleteConfirmModal();
    fixture.detectChanges();
    expect(component.costLibraryDeleteConfirmModal.validatorBlur({ value: "" })).toBeTruthy();
  });

  it('on Tab by space key should navigate to respective Cost Library page', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onTabCostLibraryNavigation({ key: KeyboardEventKey.Enter } as KeyboardEvent, library);
    fixture.detectChanges();
    expect(routerSpy).toHaveBeenCalled();

    component.onTabCostLibraryNavigation({ key: KeyboardEventKey.Space } as KeyboardEvent, library);
    fixture.detectChanges();

    component.onTabCostLibraryNavigation({ key: KeyboardEventKey.Tab } as KeyboardEvent, library);
    fixture.detectChanges();
    expect(routerSpy).toHaveBeenCalled();
  });

  it('should call deleteCostLibrary with the object in the facade that particular cost library should be deleted when clicking confirmOk()', () => {
    component.deleteCostLibraryDto = undefined;
    spyOn(component.loaderStatus, 'emit');
    component.confirmOk();

    const costLibrariesFacade = TestBed.inject(CostLibrariesFacade);

    spyOn(costLibrariesFacade, 'deleteCostLibrary');
    component.deleteCostLibraryDto = library;
    fixture.detectChanges();
    component.confirmOk();
    expect(component.deleteCostLibraryDto).toEqual(null);
    expect(component.loaderStatus.emit).toHaveBeenCalled();
  });

  it('should call confirmCancel() after clicking CANCEL button in delete confirmation modal', () => {
    component.confirmCancel();
    expect(component.deleteCostLibraryDto).toEqual(null);
  });

  it('verify else part with ngOnInit', () => {
    spyOn(component.loaderStatus, 'emit');
    const facadeStub = TestBed.inject(SystemwbsesFacade);
    const spy = spyOnProperty(facadeStub, 'isSystemWbsesLoaded$').and.returnValue(of(undefined) as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(component.loaderStatus.emit).toHaveBeenCalled();
  });

  //TODO: fix it
  xit('should validate errors', () => {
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
  })

  it('should change status flag', () => {
    library.isOnline = true;
    component.moreClicked('Enable Library Sharing', library);
    expect(component.showSnackbar).toBeTruthy();

    library.isOnline = false;
    component.moreClicked('Disable Library Sharing', library);
    expect(component.showSnackbar).toBeTruthy();
  });
});
