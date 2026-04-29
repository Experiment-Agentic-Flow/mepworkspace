import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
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

  const costLibraryServiceStub = <any>{
    update(id, patch) {
      return of([]);
    },
    get() {
      return of([]);
    }
  };

  beforeEach(async() => {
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
    it('Should check ngOnInit', () => { // COVERAGE_ONLY
      const costLibraryService = TestBed.inject(CostLibraryService);
      const spy = spyOn(costLibraryService, 'get');
      spy.and.returnValue(of(new Error('error')) as any);

      component.ngOnInit();

      const list = [];
      for (let i = 1; i < 4; i++) {
        const List = { id: '' + i, name: 'name' + i };
        list.push(List);
      }
      spy.and.returnValue(of(list) as any);

      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
      expect(component.showSnackbar).toBeTruthy();
    });
  });

  describe('ngOnChanges', () => {
    it('Should call ngOnChanges', () => {
      component.ngOnChanges({ library: new SimpleChange(undefined, undefined, true) });

      const name = { name: 'New' };
      component.ngOnChanges({ library: new SimpleChange(undefined, name, true) });
      fixture.detectChanges();
      expect(component.nameBackUp).toEqual(component.name.value);
      expect(component.name.hasValue).toBeTruthy();
    });
  });

  describe('validateNameBlur', () => {
    it('Should validate name', () => {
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

    it('trims spaces from name', () => {
      component.name.setValueDirect('  Sample  ');
      expect(component.validateNameBlur()).toBeTruthy();
      expect(component.name.value).toBe('Sample');
    });
  });

  describe('changeName', () => {
    it('On Changing Name', () => { // COVERAGE_ONLY
      component.name.value = 'Sample edited';
      component.changeName();
      expect(component.name.value).toBe('Sample edited');
      expect(component.name.hasError).toBeFalsy();

      let error: any = { status: 409 };
      let spy = spyOn(costLibraryServiceStub, 'update').and.returnValue(throwError(error) as any);
      component.name.value = 'value';
      component.name.setInitialValue('valuenew');
      component.changeName();
      expect(component.showSnackbar).toBeTruthy();

      error = { status: 500 };
      spy.and.returnValue(throwError(error) as any);
      component.name.value = 'value';
      component.name.setInitialValue('valuenew');
      component.changeName();
      expect(component.showSnackbar).toBeTruthy();
    });
  });

  describe('onKeyUpEdit', () => {
    it('On Edit', () => {
      let event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;

      component.onKeyUpEdit(event);
      expect(component.name.focused).toBeFalsy();

      event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;

      component.onKeyUpEdit(event);
      expect(component.name.focused).toBeTruthy();
    });
  });

  describe('onKeyUpOnline', () => {
    it('Should be able to toggle online', () => {
      let event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onKeyUpOnline(event);

      component.library = new LibraryDataVM();
      component.library.id = 'Library 1';
      component.library.isOnline = false;

      const data = new LibraryDataDto();
      data.isOnline = false;
      const costLibraryService = TestBed.inject(CostLibraryService);
      const patch = new JsonPatch();
      const libraryServiceSpy = spyOn(costLibraryService, 'update');
      libraryServiceSpy.and.returnValue(of(data) as any);

      event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      const spy = spyOn(component.libraryUpdated, 'emit');
      component.onKeyUpOnline(event);
      expect(component.library.isOnline).toBeFalsy();
      fixture.detectChanges();

      component.library.isOnline = true;
      data.isOnline = true;
      libraryServiceSpy.and.returnValue(of(data) as any);
      event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onKeyUpOnline(event);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
      expect(component.library.isOnline).toBeTruthy();

      libraryServiceSpy.and.returnValue(throwError('error') as any);
      component.onKeyUpOnline(event);
      fixture.detectChanges();
      expect(component.showSnackbar).toBeTruthy();
    });
  });

  describe('onKeyUpPricing', () => {
    it('Should be able to enable Pricing', () => {
      mockFeatureFlagSignal.set(true);
      fixture.detectChanges();

      let event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onKeyUpPricing(event);

      event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.library = new LibraryDataVM();
      component.library.costCenters = new Array<CostCenterVM>();
      const isCostCenter = component.hasCostCenters;
      component.onKeyUpPricing(event);
      component.confirmOk();
      const cc = component.costCenters;

      event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      component.onKeyUpPricing(event);
      component.confirmCancel();
      expect(component.simpleModal.show).toBeTruthy();

      for (let i = 1; i < 4; i++) {
        const cc = new CostCenterVM();
        cc.id = '' + i;
        cc.name = 'CostCenter' + 'i';
        cc.libraryId = 'L' + 'i';
        cc.order = i;
        component.library.costCenters.push(cc);
      }
      component.simpleModal = new BsSimpleModalComponent();
      component.onKeyUpPricing(event);
      component.confirmOk();
      expect(component.simpleModal.show).toBeTruthy();
    });
  });

  describe('onRemoveCostCenter', () => {
    it('Should Remove costcenter', () => {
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

      component.centerName.value = '';
      component.centerName.errorCode = 'fieldMustBeMoreChars';
      component.onRemoveCostCenter(center);
      expect(component.centerName.hasError).toBeTruthy();
    });
  });

  describe('onRemoveWbsHierarchy', () => {
    it('should be able to Remove WbsHierarchy', () => {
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

      const spy = spyOn(component.wbsHierarchyRemoved, 'emit');
      component.onRemoveWbsHierarchy(wbsHierarchy);
      component.confirmOk();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onSidePanelClose', () => {
    it('Should Close Panel', () => {
      component.name.value = 'value';
      component.name.errorCode = 'fieldMustBeMoreChars';
      let spy = spyOn(component.name, 'revertToOriginal');

      component.onSidePanelClose();
      expect(spy).toHaveBeenCalled();
      expect(component.nameBackUp).toEqual(component.name.value);

      spy = spyOn(component.centerName, 'revertToOriginal');

      component.name.value = '';
      component.name.errorCode = '';
      component.centerName.errorCode = 'fieldMustBeMoreChars';

      component.onSidePanelClose();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('cantDisableWarned', () => {
    it('Should disable the warning', () => {
      mockFeatureFlagSignal.set(true);
      fixture.detectChanges();

      const input = document.getElementById('togglePricingSwitch') as HTMLInputElement;
      component.cantDisableWarned();
      expect(input.checked).toBeTruthy();
    });
  });

  describe('validateCenterRenameBlur', () => {
    it('Should validate center Rename on blur', () => {
      expect(component.validateCenterRenameBlur()).toBeFalsy();
      expect(component.centerName.errorCode).toBe('fieldIsRequired');
      expect(component.showSpace).toBeTruthy();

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

      component.centerName.setValueDirect('new center');
      expect(component.validateCenterRenameBlur()).toBeTruthy();
      expect(component.showSpace).toBeFalsy();

      component.centerName.setValueDirect('CostCenter1 CostCenter1 CostCen');
      expect(component.validateCenterRenameBlur()).toBeFalsy();
      expect(component.centerName.hasError).toBeTruthy();
    });
  });

  describe('onDoubleClick', () => {
    it('On double click', () => { // COVERAGE_ONLY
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
    it('On Editor Focus out', () => {
      component.centerName.value = 'value';
      component.centerName.errorCode = '';

      component.centerName.setInitialValue('new');
      component.centerName.value = 'Test';
      component.onEditorFocusOut();

      component.centerName.setInitialValue('new');
      component.centerName.value = 'new';
      component.onEditorFocusOut();
      expect(component.editingCenterId).toBe(undefined);
    });
  });

  describe('applyChanges', () => {
    it('On applying changes', () => {
      component.centerName.setValueDirect('');
      component.centerName.errorCode = 'fieldMustBeMoreChars';
      fixture.detectChanges();
      component.applyChanges();

      const costcenter = new CostCenterDto();
      costcenter.id = '1';
      costcenter.name = 'costcenter';
      costcenter.libraryId = '1';

      const costCenterService = TestBed.inject(CostCenterService);
      const spy = spyOn(costCenterService, 'update');
      spy.and.returnValue(of(costcenter) as any);
      const dummyElement = document.createElement('panel');
      document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(dummyElement as any);

      component.centerName.setValueDirect('test');
      component.centerName.setInitialValue('test');
      component.centerName.errorCode = '';
      const dummyElementFocusSpyOn = spyOn(dummyElement, 'focus');
      component.applyChanges();
      expect(dummyElementFocusSpyOn).not.toHaveBeenCalled();

      component.centerName.setInitialValue('new');
      component.centerName.setValueDirect('test');
      const spyEmit = spyOn(component.costCenterRenamed, 'emit');
      component.applyChanges();
      expect(spyEmit).toHaveBeenCalled();
      expect(component.editingCenterId).toBe(undefined);

      spy.and.returnValue(throwError("error"));
      component.applyChanges();
    });
  });

  describe('general', () => {
    it('should validate Center Name Key', () => {
      let logic = new TextInputLogic();
      logic.value = 'Largest Name to Validate the maximum length';
      expect(component.validateCenterNameKey(logic)).toBeFalsy();
      expect(component.validateCenterNameBlur(logic)).toBeFalsy();

      logic = new TextInputLogic();
      logic.value = 'name';
      expect(component.validateCenterNameKey(logic)).toBeTruthy();
      expect(component.validateCenterNameBlur(logic)).toBeTruthy();
    });
  });

});
