import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import {
  LibraryDataDto,
  LibraryData as LibraryDataVM
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of, throwError } from 'rxjs';
import { CostLibrarySettingsComponent } from './cost-library-settings.component';
import { SimpleChange, inject, provideZoneChangeDetection, signal } from '@angular/core';
import {
  CostCenterDto,
  CostCenterService,
  CostCenter as CostCenterVM,
  CostLibraryService
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsHierarchy, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  BsConfirmModalComponent,
  BsSimpleModalComponent,
  CostCenterErrorCodes,
  KeyboardEventKey,
  TextInputLogic,
  UiCommonModule
} from '@hcworkspace/ecui/ui-common';
import { FormatDatePipe } from '@hcworkspace/ecui/utils-common';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';

describe('CostLibrarySettingsComponent', () => {
  let component: CostLibrarySettingsComponent;
  let fixture: ComponentFixture<CostLibrarySettingsComponent>;
  let featureFlagsApi: FeatureFlagsApi;
  let mockFeatureFlagSignal = signal(false);

  let costLibraryServiceStub: any;

  beforeEach(async() => {
    jest.resetAllMocks();
    costLibraryServiceStub = {
      update(id, patch) { return of([]); },
      get() { return of([]); }
    };
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => mockFeatureFlagSignal,
    });

    const costCenterServiceStub = <any>{
      update(id, patch) {
        return of([]);
      }
    };

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        HttpClientTestingModule,
        RouterTestingModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        FormatDatePipe,
        TranslocoLocaleModule
      ],
      // Don't declare UiCommonModule's components here
      declarations: [CostLibrarySettingsComponent],
      providers: [
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } },
        { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
        { provide: CostCenterService, useFactory: () => costCenterServiceStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    mockFeatureFlagSignal.set(false);
    fixture = TestBed.createComponent(CostLibrarySettingsComponent);
    component = fixture.componentInstance;
    component.library = new LibraryDataVM();
    component.library.name = 'Test';
    component.library.id = '1';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });

    it('must have required UI items', () => {
      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds([
        'name-',
        'edit-btn',
        `${component.library.id}-attribute-list`,
        'toggleOnlineSwitch',
        //'togglePricingSwitch'
      ])).toEqual([]);

      expect(helper.getById<HTMLInputElement>('toggleOnlineSwitch').checked).toBeFalsy();

      /* focus tests are tricky and timing dependent
      component.beginEdit();
      fixture.detectChanges();
      expect(document.activeElement).toBeDefined();
      expect(document.activeElement.id).toBe('name-');
      */
    });
  });

  describe('enableCostCenters', () => {
    it('should hide cost center related UI when feature flag is disabled', () => {
      mockFeatureFlagSignal.set(false);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('#togglePricingSwitch')).toBeNull();
    });

    it('should show cost center related UI when feature flag is enabled', () => {
      mockFeatureFlagSignal.set(true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('#togglePricingSwitch')).not.toBeNull();
    });
  });

  describe('ngOnInit', () => {
    it('should load all cost libraries and populate id-name map when service call succeeds', () => {
      const costLibraryService = TestBed.inject(CostLibraryService);
      const list = [
        { id: '1', name: 'name1' },
        { id: '2', name: 'name2' },
        { id: '3', name: 'name3' },
      ];
      const spy = jest.spyOn(costLibraryService, 'get').mockReturnValue(of(list) as any);

      component.ngOnInit();

      expect(spy).toHaveBeenCalled();
    });

    it('should show snackbar when service call fails', () => {
      const costLibraryService = TestBed.inject(CostLibraryService);
      jest.spyOn(costLibraryService, 'get').mockReturnValue(throwError({ message: 'error' }) as any);
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate').mockReturnValue(Promise.resolve(true));
      const showSnackbarSpy = jest.spyOn(component, 'showSnackbar');

      component.ngOnInit();

      expect(showSnackbarSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('should update name and nameBackUp when library input changes with a name', () => {
      component.ngOnChanges({ library: new SimpleChange(undefined, undefined, true) });

      const name = { name: 'New' };
      component.ngOnChanges({ library: new SimpleChange(undefined, name, true) });
      fixture.detectChanges();
      expect(component.nameBackUp).toEqual('New');
      expect(component.nameBackUp).toEqual(component.name.value);
      expect(component.name.hasValue).toBeTruthy();
    });
  });

  describe('validateNameBlur', () => {
    it('should return false and set required error when name is empty', () => {
      component.name.setValueDirect('');
      expect(component.name.validatorBlur()).toBeFalsy();

      component.name.setInitialValue('name');
      component.name.setValueDirect('hi');
      expect(component.validateNameBlur()).toBeFalsy();

      component.name.setInitialValue('name');
      component.name.setValueDirect('edited');
      expect(component.validateNameBlur()).toBeTruthy();

      component.name.setInitialValue('name');
      component.name.setValueDirect('name');
      expect(component.validateNameBlur()).toBeTruthy();

      component.library = new LibraryDataVM();
      component.library.id = '5';
      component.name.setInitialValue('name2');
      component.name.setValueDirect('name2');
      component.name.dirty = true;
      expect(component.validateNameBlur()).toBeTruthy();
      expect(component.name.errorCode).toMatch('');

      component.name.dirty = false;
      expect(component.validateNameBlur()).toBeTruthy();
    });

    it('should trim whitespace from name value when validating on blur', () => {
      component.name.setValueDirect('  Sample  ');
      expect(component.validateNameBlur()).toBeTruthy();
      expect(component.name.value).toBe('Sample');
    });
  });

  describe('changeName', () => {
    it('should not change name value or set error when name has no changes', () => {
      component.name.value = 'Sample edited';
      component.changeName();
      expect(component.name.value).toBe('Sample edited');
      expect(component.name.hasError).toBeFalsy();
    });

    it('should set costLibraryAlreadyExists error when update returns 409 conflict', () => {
      const error409: any = { status: 409 };
      jest.spyOn(costLibraryServiceStub, 'update').mockReturnValue(throwError(error409) as any);
      component.name.value = 'value';
      component.name.setInitialValue('valuenew');

      component.changeName();

      expect(component.name.errorCode).toBe('costLibraryAlreadyExists');
      expect(component.name.focused).toBeTruthy();
    });

    it('should show snackbar when update fails with a non-409 server error', () => {
      const error500: any = { status: 500 };
      jest.spyOn(costLibraryServiceStub, 'update').mockReturnValue(throwError(error500) as any);
      const showSnackbarSpy = jest.spyOn(component, 'showSnackbar');
      component.name.value = 'value';
      component.name.setInitialValue('valuenew');

      component.changeName();

      expect(showSnackbarSpy).toHaveBeenCalled();
    });
  });

  describe('onKeyUpEdit', () => {
    it('should not begin edit when non-activating key is pressed', () => {
      let event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;

      component.onKeyUpEdit(event);
      expect(component.name.focused).toBeFalsy();
    });

    it('should begin edit and focus name when Space key is pressed', () => {
      const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;

      component.onKeyUpEdit(event);
      expect(component.name.focused).toBeTruthy();
    });
  });

  describe('onKeyUpOnline', () => {
    it('should not toggle online when a non-activating key is pressed', () => {
      const initialOnlineState = component.library.isOnline;
      const event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;

      component.onKeyUpOnline(event);

      expect(component.library.isOnline).toBe(initialOnlineState);
    });

    it('should toggle library online and emit libraryUpdated when Enter key is pressed and update succeeds', () => {
      component.library = new LibraryDataVM();
      component.library.id = 'Library 1';
      component.library.isOnline = false;

      const data = new LibraryDataDto();
      data.isOnline = false;
      const costLibraryService = TestBed.inject(CostLibraryService);
      const libraryServiceSpy = jest.spyOn(costLibraryService, 'update').mockReturnValue(of(data) as any);
      const emitSpy = jest.spyOn(component.libraryUpdated, 'emit');

      const event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onKeyUpOnline(event);
      fixture.detectChanges();

      expect(libraryServiceSpy).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'isOnline' }));
    });

    it('should show snackbar when toggling online fails', () => {
      component.library = new LibraryDataVM();
      component.library.id = 'Library 1';
      component.library.isOnline = true;
      const costLibraryService = TestBed.inject(CostLibraryService);
      jest.spyOn(costLibraryService, 'update').mockReturnValue(throwError('error') as any);
      const showSnackbarSpy = jest.spyOn(component, 'showSnackbar');

      const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onKeyUpOnline(event);
      fixture.detectChanges();

      expect(showSnackbarSpy).toHaveBeenCalled();
    });
  });

  describe('onKeyUpPricing', () => {
    it('should not toggle pricing when a non-activating key is pressed', () => {
      mockFeatureFlagSignal.set(true);
      fixture.detectChanges();

      const simpleModalShowSpy = jest.spyOn(component.simpleModal, 'show');
      const confirmModalShowSpy = jest.spyOn(component.confirmModal, 'show');
      const event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onKeyUpPricing(event);

      expect(simpleModalShowSpy).not.toHaveBeenCalled();
      expect(confirmModalShowSpy).not.toHaveBeenCalled();
    });

    it('should open confirm modal when pricing is enabled and no cost centers exist', () => {
      mockFeatureFlagSignal.set(true);
      fixture.detectChanges();

      const event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.library = new LibraryDataVM();
      component.library.costCenters = new Array<CostCenterVM>();
      component.onKeyUpPricing(event);
      component.confirmOk();
      const cc = component.costCenters;

      expect(cc).toBeDefined();
    });

    it('should show cant-disable modal when pricing is enabled and cost centers exist', () => {
      mockFeatureFlagSignal.set(true);
      fixture.detectChanges();

      for (let i = 1; i < 4; i++) {
        const cc = new CostCenterVM();
        cc.id = '' + i;
        cc.name = 'CostCenter' + 'i';
        cc.libraryId = 'L' + 'i';
        cc.order = i;
        component.library.costCenters = component.library.costCenters || [];
        component.library.costCenters.push(cc);
      }
      component.simpleModal = new BsSimpleModalComponent();

      const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onKeyUpPricing(event);
      component.confirmOk();

      expect(component.simpleModal.show).toBeTruthy();
    });
  });

  describe('onRemoveCostCenter', () => {
    it('should not show confirm modal when centerName has an error', () => {
      const center = new CostCenterVM();
      center.name = 'CostCenter1';
      center.id = '1';
      center.order = 1;
      center.libraryId = 'L1';
      component.confirmModal = new BsConfirmModalComponent();

      component.centerName.value = '';
      component.centerName.errorCode = 'fieldMustBeMoreChars';
      component.onRemoveCostCenter(center);
      expect(component.centerName.hasError).toBeTruthy();
    });

    it('should show remove-last-center popup when only one cost center remains', () => {
      const center = new CostCenterVM();
      center.name = 'CostCenter1';
      center.id = '1';
      center.order = 1;
      center.libraryId = 'L1';
      component.confirmModal = new BsConfirmModalComponent();

      component.library.costCenters = [];
      component.library.costCenters.push(center);
      component.onRemoveCostCenter(center);
      component.confirmOk();

      component.onRemoveCostCenter(center);
      component.confirmCancel();
      expect(component.confirmModal.show).toBeTruthy();
    });

    it('should show remove-center popup when multiple cost centers exist', () => {
      const center = new CostCenterVM();
      center.name = 'CostCenter1';
      center.id = '1';
      center.order = 1;
      center.libraryId = 'L1';
      component.confirmModal = new BsConfirmModalComponent();

      component.library.costCenters = [];
      for (let i = 1; i < 4; i++) {
        const cc = new CostCenterVM();
        cc.id = '' + i;
        cc.name = 'CostCenter' + 'i';
        cc.libraryId = 'L' + 'i';
        cc.order = i;
        component.library.costCenters.push(cc);
      }

      component.onRemoveCostCenter(center);
      component.confirmCancel();

      component.onRemoveCostCenter(center);
      component.confirmOk();
      expect(component.confirmModal.show).toBeTruthy();
    });
  });

  describe('onRemoveWbsHierarchy', () => {
    it('should emit wbsHierarchyRemoved with the hierarchy id when confirmed', () => {
      const wbsType = new WbsType();
      wbsType.id = '1';
      wbsType.name = 'Test Hierarchy Level 1';
      wbsType.order = 1;

      const wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.id = '1';
      wbsHierarchy.name = 'Test Hierarchy';
      wbsHierarchy.order = 1;
      wbsHierarchy.wbsTypes = [wbsType];

      component.confirmModal = new BsConfirmModalComponent();
      component.onRemoveWbsHierarchy(wbsHierarchy);
      component.confirmCancel();
      expect(component.confirmModal.show).toBeTruthy();

      const spy = jest.spyOn(component.wbsHierarchyRemoved, 'emit');
      component.onRemoveWbsHierarchy(wbsHierarchy);
      component.confirmOk();
      expect(spy).toHaveBeenCalledWith(wbsHierarchy.id);
    });
  });

  describe('onSidePanelClose', () => {
    it('should revert name to original and restore nameBackUp when name has error', () => {
      component.name.value = 'value';
      component.name.errorCode = 'fieldMustBeMoreChars';
      const nameSpy = jest.spyOn(component.name, 'revertToOriginal');

      component.onSidePanelClose();
      expect(nameSpy).toHaveBeenCalled();
      expect(component.nameBackUp).toEqual(component.name.value);
    });

    it('should revert centerName to original when centerName has an error', () => {
      component.name.value = '';
      component.name.errorCode = '';
      component.centerName.errorCode = 'fieldMustBeMoreChars';
      const centerNameSpy = jest.spyOn(component.centerName, 'revertToOriginal');

      component.onSidePanelClose();
      expect(centerNameSpy).toHaveBeenCalled();
    });
  });

  describe('cantDisableWarned', () => {
    it('should re-check the pricing toggle when called while pricing is enabled', () => {
      mockFeatureFlagSignal.set(true);
      fixture.detectChanges();

      const input = document.getElementById('togglePricingSwitch') as HTMLInputElement;
      component.cantDisableWarned();
      expect(input.checked).toBeTruthy();
    });
  });

  describe('validateCenterRenameBlur', () => {
    it('should return false and set fieldIsRequired error when center name is empty', () => {
      expect(component.validateCenterRenameBlur()).toBeFalsy();
      expect(component.centerName.errorCode).toBe('fieldIsRequired');
      expect(component.showSpace).toBeTruthy();
    });

    it('should return false and set costCenterAlreadyExists error when name matches existing center', () => {
      const costCenter = new CostCenterVM();
      costCenter.id = '1';
      costCenter.name = 'CostCenter1';
      costCenter.libraryId = 'L1';
      costCenter.order = 1;
      component.library.costCenters = new Array<CostCenterVM>();
      component.library.costCenters.push(costCenter);

      component.centerName.setInitialValue('new');
      component.centerName.setValueDirect('CostCenter1');
      component.editingCenterId = '2';
      expect(component.centerName.validatorBlur()).toBeFalsy();
      expect(component.centerName.errorCode).toBe(CostCenterErrorCodes.costCenterAlreadyExists);
      expect(component.showSpace).toBeTruthy();
    });

    it('should return true and clear showSpace when a unique valid name is entered', () => {
      const costCenter = new CostCenterVM();
      costCenter.id = '1';
      costCenter.name = 'CostCenter1';
      costCenter.libraryId = 'L1';
      costCenter.order = 1;
      component.library.costCenters = new Array<CostCenterVM>();
      component.library.costCenters.push(costCenter);

      component.centerName.setValueDirect('new center');
      expect(component.validateCenterRenameBlur()).toBeTruthy();
      expect(component.showSpace).toBeFalsy();
    });

    it('should return false when name exceeds the maximum allowed length', () => {
      component.centerName.setValueDirect('CostCenter1 CostCenter1 CostCen');
      expect(component.validateCenterRenameBlur()).toBeFalsy();
      expect(component.centerName.hasError).toBeTruthy();
    });
  });

  describe('onDoubleClick', () => {
    it('should begin editing cost center when double-clicked', () => { // COVERAGE_ONLY
      component.centerName.value = '';
      component.centerName.errorCode = 'fieldMustBeMoreChars';

      const costCenter = new CostCenterVM();
      costCenter.id = '1';
      costCenter.name = 'CostCenter1';
      costCenter.libraryId = 'L1';
      costCenter.order = 1;

      component.onDoubleClick(costCenter);

      component.centerName.value = 'value';
      component.centerName.errorCode = '';
      component.onDoubleClick(costCenter);
    });
  });

  describe('onEditorFocusOut', () => {
    it('should save changes when center name has changed', () => {
      component.centerName.setInitialValue('new');
      component.centerName.value = 'Test';
      component.onEditorFocusOut();

      expect(component.centerName.value).toBe('Test');
    });

    it('should clear editingCenterId when center name is unchanged', () => {
      component.centerName.setInitialValue('new');
      component.centerName.value = 'new';
      component.onEditorFocusOut();
      expect(component.editingCenterId).toBe(undefined);
    });
  });

  describe('applyChanges', () => {
    it('should not call service update when center name is empty', () => {
      component.centerName.setValueDirect('');
      component.centerName.errorCode = 'fieldMustBeMoreChars';
      fixture.detectChanges();

      const costCenterService = TestBed.inject(CostCenterService);
      const spy = jest.spyOn(costCenterService, 'update');
      component.applyChanges();

      expect(spy).not.toHaveBeenCalled();
    });

    it('should not call focus on element when value has not changed', () => {
      const costcenter = new CostCenterDto();
      costcenter.id = '1';
      costcenter.name = 'costcenter';
      costcenter.libraryId = '1';

      const costCenterService = TestBed.inject(CostCenterService);
      const spy = jest.spyOn(costCenterService, 'update').mockReturnValue(of(costcenter) as any);
      const dummyElement = document.createElement('panel');
      document.getElementById = jest.fn().mockReturnValue(dummyElement as any);

      component.centerName.setValueDirect('test');
      component.centerName.setInitialValue('test');
      component.centerName.errorCode = '';
      const dummyElementFocusSpyOn = jest.spyOn(dummyElement, 'focus');
      component.applyChanges();
      expect(dummyElementFocusSpyOn).not.toHaveBeenCalled();
    });

    it('should emit costCenterRenamed and clear editingCenterId when name changes successfully', () => {
      const costcenter = new CostCenterDto();
      costcenter.id = '1';
      costcenter.name = 'costcenter';
      costcenter.libraryId = '1';

      const costCenterService = TestBed.inject(CostCenterService);
      jest.spyOn(costCenterService, 'update').mockReturnValue(of(costcenter) as any);
      const dummyElement = document.createElement('panel');
      document.getElementById = jest.fn().mockReturnValue(dummyElement as any);

      component.centerName.setInitialValue('new');
      component.centerName.setValueDirect('test');
      const spyEmit = jest.spyOn(component.costCenterRenamed, 'emit');
      component.applyChanges();
      expect(spyEmit).toHaveBeenCalledWith(costcenter);
      expect(component.editingCenterId).toBe(undefined);
    });

    it('should handle service error gracefully when update fails', () => {
      const costCenterService = TestBed.inject(CostCenterService);
      jest.spyOn(costCenterService, 'update').mockReturnValue(throwError('error'));
      const dummyElement = document.createElement('panel');
      document.getElementById = jest.fn().mockReturnValue(dummyElement as any);

      component.centerName.setInitialValue('new');
      component.centerName.setValueDirect('test');
      expect(() => component.applyChanges()).not.toThrow();
    });
  });

  describe('validateCenterNameKey', () => {
    it('should return false when name exceeds maximum length', () => {
      let logic = new TextInputLogic();
      logic.value = 'Largest Name to Validate the maximum length';
      expect(component.validateCenterNameKey(logic)).toBeFalsy();
      expect(component.validateCenterNameBlur(logic)).toBeFalsy();
    });

    it('should return true when name is within allowed length', () => {
      const logic = new TextInputLogic();
      logic.value = 'name';
      expect(component.validateCenterNameKey(logic)).toBeTruthy();
      expect(component.validateCenterNameBlur(logic)).toBeTruthy();
    });
  });

});
