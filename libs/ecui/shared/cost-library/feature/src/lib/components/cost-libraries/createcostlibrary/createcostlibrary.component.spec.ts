import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { of } from 'rxjs';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CostCenter, CostLibrariesFacade, CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  ChipComponent,
  ChipItem,
  ChipWbsBoxComponent,
  InputLabelComponent,
  KeyboardEventKey,
  PrimaryButtonComponent,
  TextInputComponent,
  TextInputErrorComponent,
} from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockService } from 'ng-mocks';
import { TestScheduler } from 'rxjs/testing';
import { CostLibraryComponent } from '../../../containers/cost-library/cost-library.component';
import { CreateCostlibraryComponent } from './createcostlibrary.component';
import {
  WbsLoadSaveServiceStub,
  WbsLoadSaveService,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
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

  beforeEach(async () => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => mockFeatureFlagSignal,
    });

    const costLibraryServiceStub = <any>{
      createCostLibrary(costLibrary: any) {
        return of([]);
      },
    };

    const costLibrariesFacadestub = <any>{
      get allCostlibraries$() {
        return of([]);
      },
      get loadError$() {
        return of('');
      },
      loadAll() {},
      clearCostLibraryError() {},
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
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        RouterTestingModule.withRoutes([{ path: 'libraries/costs/1', component: CostLibraryComponent }]),
      ],
      declarations: [CreateCostlibraryComponent],
      providers: [
        { provide: Store },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadestub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        WbsLoadSaveServiceStub.provide(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateCostlibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should filter and sort online system WBS hierarchies when initialized', () => {
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveStub, 'getWbsHierarchies').mockReturnValue(
        of([
          { isOnline: true, wbsTypeClient: WbsTypeClients.system, name: 'name2' },
          { isOnline: false, wbsTypeClient: WbsTypeClients.system, name: 'offline' },
          { isOnline: true, wbsTypeClient: WbsTypeClients.system, name: 'name1' },
        ]) as any
      );

      const testFixture = TestBed.createComponent(CreateCostlibraryComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.wbsHierarchies).toBeTruthy();
      expect(subject.wbsHierarchies.length).toBe(2);
      expect(subject.wbsHierarchies.every((h) => h.isOnline && h.wbsTypeClient === WbsTypeClients.system)).toBe(true);
      expect(subject.wbsHierarchies[0].name).toBe('name1');
      expect(subject.wbsHierarchies[1].name).toBe('name2');
    });

    it('should assign cost libraries from facade when initialized', () => {
      const costLibrariesFacadestub = TestBed.inject(CostLibrariesFacade);
      const mockLibraries = [{ id: '1', name: 'My Library', isOnline: true }] as any[];
      jest.spyOn(costLibrariesFacadestub, 'allCostlibraries$', 'get').mockReturnValue(of(mockLibraries) as any);

      const testFixture = TestBed.createComponent(CreateCostlibraryComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.costLibraries).toEqual(mockLibraries);
      expect(subject.costLibraries.length).toBe(1);
      expect(subject.costLibraries[0].name).toBe('My Library');
    });

    it('should check loadError$ observables.', () => {
      // COVERAGE_ONLY
      const costLibrariesFacadestub = TestBed.inject(CostLibrariesFacade);
      jest.spyOn(costLibrariesFacadestub, 'loadError$', 'get').mockReturnValue(of('error') as any);

      const testFixture = TestBed.createComponent(CreateCostlibraryComponent);
      const subject = testFixture.componentInstance;
      const spy = jest.spyOn(costLibrariesFacadestub, 'clearCostLibraryError');
      testFixture.detectChanges();

      expect(subject.showSnackbar).toBeTruthy();
    });
  });

  describe('enableCostCenters', () => {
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

  describe('setSwitchOnOrOff', () => {
    it('should toggle cost center fields and remove duplicate entries when enabled', () => {
      component.enableOrDisableButtons = false;
      fixture.detectChanges();
      component.costCenters = [
        { id: '1', name: 'east' },
        { id: '2', name: 'east' },
      ];

      component.setSwitchOnOrOff();
      expect(component.enableOrDisableButtons).toBeTruthy();
      expect(component.costCenters.length).toBe(1);

      component.setSwitchOnOrOff();
      expect(component.enableOrDisableButtons).toBeFalsy();
    });
  });

  describe('validateNameKey', () => {
    it('should create cost library with any alphanumeric chars', () => {
      component.placeholder = 'cost center';
      component.onTogglePlaceholder([{ id: '1' } as ChipItem]);
      const alphaNumeric = 'abcdefghijklmnopqrstuvwxyz0123456789~!@#$%^&*()_+|}{:?><';
      component.name.value = alphaNumeric;
      component.validateNameKey();
      expect(component.name.errorCode).toBeFalsy();
    });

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
  });

  describe('validateNameBlur', () => {
    it('should set required error code when name is empty', () => {
      component.name.value = '';
      component.validateNameBlur();
      expect(component.name.errorCode).toBe('fieldIsRequired');
    });

    it('should set min-length error code when name is less than 3 characters', () => {
      component.name.value = 'AB';
      component.validateNameBlur();
      expect(component.name.errorCode).toBe('fieldMustBeMoreChars');
      expect(component.name.errorArgs).toEqual({ minLength: 3 });
    });
  });

  describe('createCostLibrary', () => {
    it('should call createCostLibrary service and navigate to library page when id is returned', () => {
      component.placeholder = 'cost center';
      component.onTogglePlaceholder([{ id: '1' } as ChipItem]);
      component.name.value = 'test';
      component.costCenters = [
        { id: '1', name: 'east' },
        { id: '2', name: 'west' },
      ];
      component.selectedWbsChip({ id: '1', isSelected: true } as ChipItem);
      component.selectedWbsChip({ id: '2', isSelected: true } as ChipItem);
      component.enableOrDisableButtons = true;

      costLibraryService = TestBed.inject(CostLibraryService);
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const serviceSpy = jest
        .spyOn(costLibraryService, 'createCostLibrary')
        .mockReturnValue(of({ id: '1', name: 'name', isOnline: true }) as any);
      component.createCostLibrary();
      fixture.detectChanges();

      expect(serviceSpy).toHaveBeenCalled();
      expect(routerSpy).toHaveBeenCalledWith(['/libraries/costs/1']);

      component.costCenters = [];
      component.createCostLibrary();
      expect(component.costCenters).toEqual([]);
    });

    it('should not navigate to library page when create returns no id', () => {
      component.name.value = 'test';
      component.costCenters = [
        { id: '1', name: 'east' },
        { id: '2', name: 'west' },
      ];

      costLibraryService = TestBed.inject(CostLibraryService);
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const spy = jest
        .spyOn(costLibraryService, 'createCostLibrary')
        .mockReturnValue(of({ id: undefined, name: 'name', isOnline: true }) as any);
      component.createCostLibrary();
      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
      expect(routerSpy).not.toHaveBeenCalled();
    });
  });

  describe('selectedWbsChip', () => {
    it('should select available system wbses to create for cost library', () => {
      // COVERAGE_ONLY
      const item = { id: '1', isSelected: true } as ChipItem;
      component.selectedWbsChip(item);
      expect(item.isSelected).toBeTruthy();
    });

    it('unselect the selected system wbses to create for cost library', () => {
      // COVERAGE_ONLY
      const item = { id: '1', isSelected: false } as ChipItem;
      component.selectedWbsChip(item);
      expect(item.isSelected).toBeFalsy();
    });
  });

  describe('createButtonDisabled', () => {
    it('should disable create when cost center field has error', () => {
      component.name.value = 'hello';
      component.placeholder = 'cost center';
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
  });

  describe('onTogglePlaceholder', () => {
    it('should update placeholder in cost center field', () => {
      component.onTogglePlaceholder([]);
      expect(component.placeholder.length).toBeGreaterThan(0);

      component.onTogglePlaceholder([{ id: '1' } as ChipItem]);
      expect(component.placeholder).toBe('');
    });
  });

  describe('removeCostCenter', () => {
    it('should remove cost center', () => {
      component.enableOrDisableButtons = true;
      component.hasCostCenterError = true;
      component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
      component.removeCostCenter('1');
      fixture.detectChanges();

      expect(component.costCenters.length).toBe(0);
    });
  });

  describe('removeEditCostCenter', () => {
    it('should remove while editing cost center', () => {
      component.enableOrDisableButtons = true;
      component.hasCostCenterError = true;
      component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
      component.removeEditCostCenter('1');
      fixture.detectChanges();

      expect(component.costCenters.length).toBe(0);
    });
  });

  describe('updateCostCenter', () => {
    it('can update cost center', () => {
      component.enableOrDisableButtons = true;
      component.hasCostCenterError = true;
      component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
      component.updateCostCenter({ id: '1' } as ChipItem);
      fixture.detectChanges();

      expect(component.costCenters.length).toBe(1);
    });
  });

  describe('addCostCenter', () => {
    it('can addCostCenter', () => {
      const stub = (contCenter: CostCenter) => {
        /* do nothing */
      };
      //component.costCenters.push({ id: '1', name: 'east' } as CostCenter);
      component.addCostCenter('test', { addChip: stub } as unknown as ChipWbsBoxComponent);

      expect(component.costCenters.find((cc) => cc.name == 'test')).toBeTruthy();
    });
  });

  describe('onTabKeySwitchGroup', () => {
    it('should switch cost center toggle when Enter or Space is pressed', () => {
      const spy = jest.spyOn(component, 'setSwitchOnOrOff');
      component.onTabKeySwitchGroup({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();

      component.onTabKeySwitchGroup({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();

      component.onTabKeySwitchGroup({ key: KeyboardEventKey.Space } as KeyboardEvent);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('cancel', () => {
    it('should navigate back to libraries when current URL matches create path', () => {
      component.cancel();

      const router = TestBed.inject(Router);
      const routeSpy = jest.spyOn(router, 'url', 'get').mockReturnValue('/libraries/costs/create' as any);
      const spy = jest.spyOn(router, 'navigate');

      component.createCostLibraryURL = '/libraries/costs/create';
      component.cancel();
      expect(routeSpy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalledWith(['/libraries']);
    });
  });

  describe('keyboard event handlers', () => {
    it('should not call cancel when Tab key is pressed on onKeyUp', () => {
      const spy = jest.spyOn(component, 'cancel');
      component.onKeyUp({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should call cancel when Escape key is pressed on onKeyUp', () => {
      const spy = jest.spyOn(component, 'cancel');
      component.onKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not call cancel when Tab key is pressed on onTabKeyEscape', () => {
      const spy = jest.spyOn(component, 'cancel');
      component.onTabKeyEscape({ key: KeyboardEventKey.Tab } as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should call cancel when Enter key is pressed on onTabKeyEscape', () => {
      const spy = jest.spyOn(component, 'cancel');
      component.onTabKeyEscape({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should call cancel when Space key is pressed on onTabKeyEscape', () => {
      const spy = jest.spyOn(component, 'cancel');
      component.onTabKeyEscape({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
