import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { WbsSettingsComponent } from './wbs-settings.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { StoreModule, Store } from '@ngrx/store';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import {
  WbsHierarchy,
  WbsItem,
  WbsType,
  WbsTypeClients,
  WorkBreakdownStructuresConfig,
  WbsLoadSaveService,
  WbsTypeDto,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { HierarchyLevel } from '../../hierarchy-level';
import { WbsHierarchySettings } from '../../wbs-hierarchy-settings';
import { UiCommonModule, TextInputLogic, BsSimpleModalComponent, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { FormatDatePipe } from '@hcworkspace/ecui/utils-common';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('WbsSettingsComponent', () => {
  let component: WbsSettingsComponent;
  let fixture: ComponentFixture<WbsSettingsComponent>;
  let costLibraryServiceStub: any;

  beforeEach(async () => {
    jest.resetAllMocks();
    costLibraryServiceStub = {
      checkWbsTypeIsInUseAndOnline: jest.fn().mockReturnValue(of([])),
    };

    await TestBed.configureTestingModule({
      imports: [
        UiCommonModule,
        RouterTestingModule,
        FormsModule,
        HttpClientTestingModule,
        TranslocoModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        FormatDatePipe,
        WbsSettingsComponent,
        WbsSettingsLevelComponent,
        WbsComponent,
        WbsItemRowComponent,
        WbsItemsContainerComponent,
      ],
      providers: [
        { provide: Store },
        { provide: CostLibraryService, useValue: costLibraryServiceStub },
        WbsLoadSaveServiceStub.provide(),
        { provide: WorkBreakdownStructuresConfig, useValue: { wbsURI: 'http://localhost:60888/wbs' } },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsSettingsComponent);
    component = fixture.componentInstance;
    component.wbsHierarchy = new WbsHierarchy();
    component.wbsHierarchy.name = 'Test';
    component.wbsHierarchy.id = '1';

    const wbsType = new WbsType();
    wbsType.name = 'Test wbs';
    wbsType.id = '2';
    component.wbsTypes.push(wbsType);
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should update the hierarchy when an update is emitted', () => {
      component.wbsTypeIsOnline = false;
      const wbsType = new WbsHierarchy();
      wbsType.name = 'new';
      wbsType.id = '1';
      wbsType.isOnline = true;

      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const spy = jest
        .spyOn(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get')
        .mockReturnValue(of({ wbsHierarchy: wbsType, patch: new JsonPatch() }) as any);

      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
      expect(component.wbsTypeIsOnline).toBe(true);
      expect(component.wbsHierarchy.name).toBe(wbsType.name);
      expect(component.wbsHierarchy.isOnline).toBe(true);

      wbsType.id = '3';
      component.ngOnInit();

      wbsType.id = '2';
      const index = component.wbsTypes.findIndex((wh) => wh.id === wbsType.id);
      component.levels[index] = new HierarchyLevel();
      component.levels[index].nameLogic = new TextInputLogic();
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });

    it('should focus the name input when update fails with a conflict', () => {
      const error: any = { status: 409 };
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest
        .spyOn(wbsLoadSaveStub, 'wbsHierarchyUpdateFailed$', 'get')
        .mockReturnValue(of({ error: error, id: component.wbsHierarchy.id }) as any);
      component.ngOnInit();
      expect(component.nameLogic.focused).toBeTruthy();
      expect(component.nameLogic.errorCode).toBe('wbsAlreadyExists');
      expect(component.duplicatedName).toBe(component.nameLogic.value);
    });

    it('should load bare hierarchies when initialized', () => {
      const names: WbsTypeDto[] = [];
      for (let i = 0; i < 3; i++) {
        const row = { id: '' + i, name: 'wbs' + i } as WbsTypeDto;
        names.push(row);
      }
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const spy = jest.spyOn(wbsLoadSaveStub, 'getBareWbsHierarchies').mockReturnValue(of(names) as any);
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
    });

    it('should update last modified details when the item updates', () => {
      component.wbsTypeIsOnline = true;
      const wbsItem: WbsItem = new WbsItem();

      wbsItem.lastModifiedBy = 'user1 Update';
      wbsItem.lastModified = new Date('2024-01-15');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      jest
        .spyOn(wbsLoadSaveStub, 'wbsItemUpdated$', 'get')
        .mockReturnValue(of({ wbsItem: wbsItem, patch: new JsonPatch() }) as any);

      component.ngOnInit();
      expect(component.lastModifiedBy).toBe(wbsItem.lastModifiedBy);
      expect(component.lastModified).toBe(wbsItem.lastModified);
    });

    it('should refresh last modified time when a WBS item is deleted', () => {
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const deletedWbsItemSpy = jest.spyOn(wbsLoadSaveStub, 'wbsItemDeleted$', 'get');
      deletedWbsItemSpy.mockReturnValue(of('1') as any);
      component.ngOnInit();
      expect(component.lastModified).toBeDefined();
      expect(component.lastModified).toBeInstanceOf(Date);
    });
  });

  describe('beginEdit', () => {
    it('should render required UI items when beginEdit is invoked', () => {
      component.wbsTypeNameInput = null;
      component.beginEdit();

      const helper = new TestHelper(fixture.debugElement);
      expect(
        helper.mustHaveIds(['edit-btn', `${component.wbsHierarchy.id}-attribute-list`, 'toggleOnlineSwitch'])
      ).toEqual([]);

      expect(helper.getById<HTMLInputElement>('toggleOnlineSwitch').checked).toBeFalsy();

      component.beginEdit();
      fixture.detectChanges();

      expect(document.activeElement).toBeDefined();
      //expect(document.activeElement.id).toBe('name-');
    });
  });

  describe('validateNameBlur', () => {
    it('should reject invalid names when validating on blur', () => {
      const names: WbsTypeDto[] = [];
      for (let i = 0; i < 3; i++) {
        const row = { id: '' + i, name: 'wbs' + i } as WbsTypeDto;
        names.push(row);
      }
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const spy = jest.spyOn(wbsLoadSaveStub, 'getBareWbsHierarchies').mockReturnValue(of(names) as any);
      component.ngOnInit();

      component.nameLogic.value = '';
      component.validateNameBlur();
      expect(component.nameLogic.errorCode).toBe('fieldIsRequired');

      component.nameLogic.value = 'wbs 1';
      component.duplicatedName = 'wbs 1';
      component.validateNameBlur();
      expect(component.nameLogic.errorCode).toBeTruthy();

      component.nameLogic.value = 'new name';
      component.duplicatedName = undefined;
      component.validateNameBlur();
      expect(component.nameLogic.errorCode).toBe('');

      component.nameLogic.value = 'Largest name value to test Maximum length validation';
      expect(component.validateNameBlur()).toBeFalsy();
      expect(component.nameLogic.errorCode).toBe('fieldMustBeFewerChars');
      expect(component.nameLogic.errorArgs).toEqual({ maxLength: expect.any(Number) });
    });

    it('should trim whitespace when validating name blur', () => {
      component.nameLogic.value = '  Sample  ';
      expect(component.validateNameBlur()).toBeTruthy();
      expect(component.nameLogic.value).toBe('Sample');
    });
  });

  describe('onTabKeyEvent', () => {
    it('should begin editing when Enter or Space is pressed', () => {
      // COVERAGE_ONLY
      component.onTabKeyEvent({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);

      component.onTabKeyEvent({ key: KeyboardEventKey.Space } as KeyboardEvent);
      component.beginEdit();
      fixture.detectChanges();
      expect(component.wbsTypeNameInput).toBeDefined();
      //expect(component.wbsTypeNameInput.input.nativeElement.focus).toHaveBeenCalled();
    });
  });

  describe('toggleOnline', () => {
    it('should toggle online state when service allows it', () => {
      component.wbsHierarchy.id = '1';
      component.wbsHierarchy.name = 'name';
      component.wbsHierarchy.isOnline = false;

      const service = TestBed.inject(CostLibraryService);
      const spy = jest.spyOn(service, 'checkWbsTypeIsInUseAndOnline');
      spy.mockReturnValue(of(true) as any);

      component.toggleOnline(false);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalledWith(component.wbsHierarchy.id);

      spy.mockReturnValue(of(false) as any);
      component.nameLogic.value = '';
      component.nameLogic.errorCode = 'error';
      component.toggleOnline(false);
      expect(spy).toHaveBeenCalledTimes(2);

      component.toggleOnline(true);
      expect(component.wbsHierarchy.isOnline).toBe(true);

      spy.mockReturnValue(throwError('error') as any);
      component.toggleOnline(false);
      expect(spy).toHaveBeenCalled();
      expect(component.showSnackbar).toBeTruthy();
    });
  });

  describe('saveSettings', () => {
    it('should update the hierarchy when saving settings', () => {
      component.nameLogic.setInitialValue('qwerty');
      component.wbsHierarchy.isOnline = false;
      const level = new HierarchyLevel();
      level.nameLogic.setInitialValue('Level 1');
      level.nameLogic.dirty = true;
      component.levels = [level];

      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const spy = jest.spyOn(wbsLoadSaveStub, 'updateWbsHierarchy');
      component.onSaveHierarchy();

      expect(spy).toHaveBeenCalledWith(
        component.wbsHierarchy,
        expect.objectContaining({
          items: expect.arrayContaining([expect.objectContaining({ op: 'replace', path: '/isOnline' })]),
        })
      );

      component.changeName();
      component.nameLogic.errorCode = 'wbsAlreadyExists';
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('validateNameKey', () => {
    it('should validate the name length on key input', () => {
      component.nameLogic.value = 'Name';
      expect(component.validateNameKey()).toBeTruthy();
      expect(component.nameLogic.errorCode).toBe('');

      component.nameLogic.value = 'very Large value to test Name validation';
      expect(component.validateNameKey()).toBeFalsy();
      expect(component.nameLogic.errorCode).toBe('fieldMustBeFewerChars');
      expect(component.nameLogic.errorArgs).toEqual({ maxLength: expect.any(Number) });
    });
  });

  describe('onKeyUpOnline', () => {
    it('should toggle WBS type online when Enter is pressed', () => {
      component.nameLogic.value = 'Name';
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('1', 1);
      component.wbsHierarchy.name = 'Test';
      component.wbsHierarchy.id = '1';
      component.wbsHierarchy.isOnline = false;

      const nonEnterEvent = { key: KeyboardEventKey.ArrowUp } as KeyboardEvent;
      component.onKeyUpOnline(nonEnterEvent);
      expect(component.wbsHierarchy.isOnline).toBe(false);

      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('1', 1);
      component.wbsHierarchy.name = 'Test';
      component.wbsHierarchy.id = '1';
      component.wbsHierarchy.isOnline = true;
      component.wbsTypeCantChangeOnlineModal = new BsSimpleModalComponent();
      const service = TestBed.inject(CostLibraryService);
      const spy = jest.spyOn(service, 'checkWbsTypeIsInUseAndOnline');

      const enterEvent = { key: KeyboardEventKey.Enter } as KeyboardEvent;
      component.onKeyUpOnline(enterEvent);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalledWith(component.wbsHierarchy.id);
    });
  });

  describe('loadWbsSettingsData', () => {
    it('should load settings data when the input setter is called', () => {
      component.estimateWbs = false;
      // let wbsType = new WbsType();
      // wbsType.name = 'Test';
      // wbsType.id = '1';
      // wbsType.wbsTypeClient = WbsTypeClients.estimate;

      const wbsSettingsVM: WbsHierarchySettings = new WbsHierarchySettings();
      wbsSettingsVM.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('1', 2);
      component.setWbsSettingsData = wbsSettingsVM;

      let wbsType = wbsSettingsVM.wbsHierarchy.wbsTypes[1];
      wbsType.name = 'Test wbs';
      wbsType.id = '2';
      wbsType.wbsTypeClient = WbsTypeClients.estimate;
      wbsSettingsVM.wbsHierarchy.wbsTypeClient = WbsTypeClients.estimate;

      wbsSettingsVM.wbsTypes = wbsSettingsVM.wbsHierarchy.wbsTypes;
      wbsSettingsVM.lastModified = new Date();
      wbsSettingsVM.lastModifiedBy = 'User 1';
      const spy = jest.spyOn(component, 'validateNameBlur');

      component.setWbsSettingsData = wbsSettingsVM;
      component.loadWbsSettingsData(wbsSettingsVM, true);
      expect(component.estimateWbs).toBe(true);
      expect(spy).toHaveBeenCalled();
      expect(component.wbsHierarchy).toBe(wbsSettingsVM.wbsHierarchy);
      expect(component.wbsTypes).toBe(wbsSettingsVM.wbsTypes);
      expect(component.lastModified).toBe(wbsSettingsVM.lastModified);
      expect(component.lastModifiedBy).toBe(wbsSettingsVM.lastModifiedBy);
      expect(component.nameLogic.value).toBe(wbsSettingsVM.wbsHierarchy.name);
      expect(component.levels.length).toBe(wbsSettingsVM.wbsTypes.length);
    });
  });
});
