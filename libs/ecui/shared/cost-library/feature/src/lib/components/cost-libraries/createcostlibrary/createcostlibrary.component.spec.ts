import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { of } from 'rxjs';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import {
  CostCenter,
  CostLibrariesFacade,
  CostLibraryService,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { ChipComponent, ChipItem, ChipWbsBoxComponent, InputLabelComponent, KeyboardEventKey, PrimaryButtonComponent, TextInputComponent, TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockService } from 'ng-mocks';
import { TestScheduler } from 'rxjs/testing';
import { CostLibraryComponent } from '../../../containers/cost-library/cost-library.component';
import { CreateCostlibraryComponent } from './createcostlibrary.component';
import { WbsLoadSaveServiceStub, WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe(CreateCostlibraryComponent.name, () => {
  let component: CreateCostlibraryComponent;
  let fixture: ComponentFixture<CreateCostlibraryComponent>;
  let costLibraryService: CostLibraryService;

  const scheduler = new TestScheduler((actual, expected) => {
    expect(actual).toEqual(expected);
  });

  let featureFlagsApi: FeatureFlagsApi;
  let mockFeatureFlagSignal = signal(false);

  beforeEach(async() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => mockFeatureFlagSignal,
    });

    const costLibraryServiceStub = <any>{
      createCostLibrary(costLibrary: any) {
        return of([]);
      }
    };

    const costLibrariesFacadestub = <any>{
      get allCostlibraries$() {
        return of([]);
      },
      get loadError$() {
        return of("");
      },
      loadAll() { },
      clearCostLibraryError() { }
    };

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        ChipWbsBoxComponent,
        MockComponent(ChipComponent),
        TextInputComponent,
        InputLabelComponent,
        TextInputErrorComponent,
        MockComponent(PrimaryButtonComponent),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        RouterTestingModule.withRoutes([
          { path: 'libraries/costs/1', component: CostLibraryComponent }
        ])
      ],
      declarations: [
        CreateCostlibraryComponent,
      ],
      providers: [
        { provide: Store },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadestub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        WbsLoadSaveServiceStub.provide(),
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateCostlibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onInit', () => {
    it('should assign systemwbses observables.', () => {
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      spyOn(wbsLoadSaveStub, 'getWbsHierarchies').and.returnValue(
        of([
          { isOnline: true, wbsTypeClient: WbsTypeClients.system, name: 'name1' },
          { isOnline: true, wbsTypeClient: WbsTypeClients.system, name: 'name2' }
        ]) as any
      );

      const testFixture = TestBed.createComponent(CreateCostlibraryComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.wbsHierarchies).toBeTruthy();
    });

    it('should assign costlibraries observables.', () => {
      const costLibrariesFacadestub = TestBed.inject(CostLibrariesFacade);
      spyOnProperty(costLibrariesFacadestub, 'allCostlibraries$').and.returnValue(of([]) as any);

      const testFixture = TestBed.createComponent(CreateCostlibraryComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.costLibraries).toBeTruthy();

      spyOnProperty(costLibrariesFacadestub, 'loadError$').and.returnValue(of(undefined));
      testFixture.detectChanges();
      expect(subject.showSnackbar).toBeTruthy();
    });

    it('should check loadError$ observables.', () => {
      const costLibrariesFacadestub = TestBed.inject(CostLibrariesFacade);
      spyOnProperty(costLibrariesFacadestub, 'loadError$').and.returnValue(of('error') as any);

      const testFixture = TestBed.createComponent(CreateCostlibraryComponent);
      const subject = testFixture.componentInstance;
      const spy = spyOn(costLibrariesFacadestub, 'clearCostLibraryError')
      testFixture.detectChanges();

      expect(subject.showSnackbar).toBeTruthy();
    });
  });

  describe('Cost Centers feature flag', () => {
    it('should hide cost center related UI when feature flag is disabled', () => {
      mockFeatureFlagSignal.set(false);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('#cost-center-toggle-button')).toBeNull();
    });

    it('should show cost center related UI when feature flag is enabled', () => {
      mockFeatureFlagSignal.set(true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('#cost-center-toggle-button')).not.toBeNull();
    });
  });

  it('enable or disable cost center field', () => {
    component.enableOrDisableButtons = false;
    fixture.detectChanges();
    component.costCenters = [{ id: '1', name: 'east' }, { id: '2', name: 'east' }];

    component.setSwitchOnOrOff();
    expect(component.enableOrDisableButtons).toBeTruthy();
    expect(component.costCenters.length).toBe(1);

    component.setSwitchOnOrOff();
    expect(component.enableOrDisableButtons).toBeFalsy();
  });

  it('should create cost library with any alphanumeric chars', () => {
    component.placeholder = "cost center";
    component.onTogglePlaceholder([{ id: '1' } as ChipItem]);
    const alphaNumeric = 'abcdefghijklmnopqrstuvwxyz0123456789~!@#$%^&*()_+|}{:?><';
    component.name.value = alphaNumeric;
    component.validateNameKey();
    expect(component.name.errorCode).toBeFalsy();
  });

  it('should not create cost library w/o name', () => {
    component.name.value = '';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

  it('should not create cost library with less than 3 char length', () => {
    component.name.value = 'AB';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
  });

  // it('should validate duplicate cost library name', () => {
  //   component.name.value = 'cl1';
  //   component.costLibraries = undefined;
  //   component.createCostLibraryName();

  //   component.costLibraries = [{ id: '123', name: 'cl1', isOnline: true }];
  //   component.createCostLibraryName();
  //   component.name.value = 'cl1';
  //   component.validateNameBlur();
  //   expect(component.costLibraries).toBeDefined();
  // });

  it('should not create cost library with more than 100 char length', () => {
    const maxLength =
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789~!@#$%^&*()_+|}{:?><abcdefghijklmnopqrs';
    component.name.value = maxLength;
    component.validateNameKey();
    expect(component.name.errorCode).toBeTruthy();
  });

  it('should create cost library with 100 char length', () => {
    const nameLength =
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789~!@#$%^&*()_+|}{:?><abcdefghijklmnopqr';
    component.name.value = nameLength;
    component.validateNameKey();
    expect(component.name.errorCode).toBeFalsy();
  });

  it('should create cost library', () => {
    component.placeholder = "cost center";
    component.onTogglePlaceholder([{ id: '1' } as ChipItem]);
    component.name.value = 'test';
    component.costCenters = [{ id: '1', name: 'east' }, { id: '2', name: 'west' }];
    component.selectedWbsChip({ id: '1', isSelected: true } as ChipItem);
    component.selectedWbsChip({ id: '2', isSelected: true } as ChipItem);
    component.enableOrDisableButtons = true;

    costLibraryService = TestBed.inject(CostLibraryService);
    const newService = spyOn(costLibraryService, 'createCostLibrary').and.returnValue(
      of({ id: '1', name: 'name', isOnline: true }) as any
    );
    component.createCostLibrary();
    fixture.detectChanges();
    expect(newService).toHaveBeenCalled();

    component.costCenters = [];
    component.createCostLibrary();
    expect(component.costCenters).toEqual([]);

    // newService.and.returnValue(throwError('error'));
    // component.createCostLibrary();
    // expect(component.showSnackbar).toBeTruthy();
  });

  it('should not create cost library', () => {
    component.name.value = 'test';
    component.costCenters = [{ id: '1', name: 'east' }, { id: '2', name: 'west' }];

    costLibraryService = TestBed.inject(CostLibraryService);
    const spy = spyOn(costLibraryService, 'createCostLibrary').and.returnValue(
      of({ id: undefined, name: 'name', isOnline: true }) as any
    );
    component.createCostLibrary();
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('on Tab by esc key should navigate back to libraries page', () => {
    component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);

    const spy = spyOn(component, 'cancel');
    component.onKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();

    component.onTabKeyEscape({ key: KeyboardEventKey.Tab } as KeyboardEvent);
    fixture.detectChanges();

    component.onTabKeyEscape({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();

    component.cancel();
    component.onTabKeyEscape({ key: KeyboardEventKey.Space } as KeyboardEvent);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('on Tab by enter key should switch on/off cost center toggle', () => {
    const spy = spyOn(component, 'setSwitchOnOrOff');
    component.onTabKeySwitchGroup({ key: KeyboardEventKey.Tab } as KeyboardEvent);
    expect(spy).not.toHaveBeenCalled();

    component.onTabKeySwitchGroup({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();

    component.onTabKeySwitchGroup({ key: KeyboardEventKey.Space } as KeyboardEvent);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('should select available system wbses to create for cost library', () => {
    const item = { id: '1', isSelected: true } as ChipItem;
    component.selectedWbsChip(item);
    expect(item.isSelected).toBeTruthy();
  });

  it('unselect the selected system wbses to create for cost library', () => {
    const item = { id: '1', isSelected: false } as ChipItem;
    component.selectedWbsChip(item);
    expect(item.isSelected).toBeFalsy();
  });

  it('create button should be disabled when cost center field has error', () => {
    component.name.value = "hello";
    component.placeholder = "cost center";
    component.onTogglePlaceholder([{ id: '1' } as ChipItem]);
    component.enableOrDisableButtons = true;
    component.hasCostCenterError = true;
    component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
    fixture.detectChanges();
    expect(component.createButtonDisabled).toBe(true);

    component.hasCostCenterError = false;
    fixture.detectChanges();
    expect(component.createButtonDisabled).toBe(false);
  });

  it('remove cost center', () => {
    component.enableOrDisableButtons = true;
    component.hasCostCenterError = true;
    component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
    component.removeCostCenter('1');
    fixture.detectChanges();

    expect(component.costCenters.length).toBe(0);
  });

  it('should remove while editing cost center', () => {
    component.enableOrDisableButtons = true;
    component.hasCostCenterError = true;
    component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
    component.removeEditCostCenter('1');
    fixture.detectChanges();

    expect(component.costCenters.length).toBe(0);
  });

  it('can update cost center', () => {
    component.enableOrDisableButtons = true;
    component.hasCostCenterError = true;
    component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
    component.updateCostCenter({ id: '1' } as ChipItem);
    fixture.detectChanges();

    expect(component.costCenters.length).toBe(1);
  });

  it('can addCostCenter', () => {
    const stub = (contCenter: CostCenter) => { /* do nothing */ };
    //component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
    component.addCostCenter("test", { addChip: stub } as unknown as ChipWbsBoxComponent);

    expect(component.costCenters.find(cc => cc.name == "test")).toBeTruthy();
  });

  it('should update placeholder in cost center field', () => {
    component.onTogglePlaceholder([]);
    expect(component.placeholder.length).toBeGreaterThan(0);

    component.onTogglePlaceholder([{ id: '1' } as ChipItem]);
    expect(component.placeholder).toBe('');
  });

  it('should add CostCenter', () => {
    component.cancel();

    const router = TestBed.inject(Router);
    const routeSpy = spyOnProperty(router, 'url', 'get').and.returnValue('/libraries/costs/create' as any);
    const spy = spyOn(router, 'navigate');

    component.createCostLibraryURL = '/libraries/costs/create';
    component.cancel()
    expect(routeSpy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
  });

  //TODO: fix it
  // it('should validate error', () => {
  //   spyOnProperty(TestBed.inject(CostLibrariesFacade), 'error$').and.returnValue(throwError('error'));
  //   const snackbarService = TestBed.inject(SnackbarService);
  //   const spy = spyOn(snackbarService, 'show');
  //   component.ngOnInit();
  //   expect(component.showSnackbar).toBeTruthy();
  //   expect(spy).toHaveBeenCalled();
  // });
});
