import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Store, StoreModule } from '@ngrx/store';
import { EMPTY, Subject } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { UserAppDataViewModel, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { UserAppSettingManager } from './user-appsettings-manager';

describe(UserAppSettingManager.name, () => {
  let stateServiceStub: any;

  beforeEach(async () => {
    jest.resetAllMocks();

    stateServiceStub = {
      userSettings$: EMPTY,
      saveUserSettings: jest.fn(),
      updateUserSettings: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule, StoreModule.forRoot({})],
      providers: [
        UserAppSettingManager,
        { provide: Store },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
      expect(service).toBeTruthy();
    });
  });

  describe('setSettingByKeys', () => {
    it('should call updateUserSettings exactly once with the correct value when userAppData is set', () => {
      const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
      const stateservice: StateService = TestBed.inject(StateService);

      const vm = new UserAppDataViewModel();
      vm.id = '1';
      vm.value = {
        addItemsToEstimateBrowser: {
          selectedCostLibraryId: '1',
          selectedCostCenterId: '1',
          browseItemsByWbsHierarchyId: '1',
        },
        application: { dontAskClipboardFireFox: false },
        views: { pinnedViews: [], userViews: [], defaultViewId: '' },
        itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
      } as UserDataModelValue;

      service.userAppData = vm;
      service.setSettingByKeys('newValue', 'key1');

      expect(stateservice.updateUserSettings).toHaveBeenCalledTimes(1);
      expect(stateservice.updateUserSettings).toHaveBeenCalledWith(expect.anything(), 'newValue');
      expect(service.getSettings()).toBeDefined();
    });

    it('should not call updateUserSettings and should return undefined from getSettings when userAppData is undefined', () => {
      const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
      const stateservice: StateService = TestBed.inject(StateService);

      service.userAppData = undefined;
      service.setSettingByKeys('', 'key 1');

      expect(stateservice.updateUserSettings).not.toHaveBeenCalled();
      expect(service.getSettings()).toBeUndefined();
    });
  });

  describe('userAppData', () => {
    it('should update userAppData with latest value when userSettings$ emits', () => {
      const userSettingsSubject = new Subject<UserAppDataViewModel>();
      stateServiceStub.userSettings$ = userSettingsSubject;

      const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);

      const vm = new UserAppDataViewModel();
      vm.id = 'new-id';
      vm.value = {
        addItemsToEstimateBrowser: {
          selectedCostLibraryId: '1',
          selectedCostCenterId: '1',
          browseItemsByWbsHierarchyId: '1',
        },
        application: { dontAskClipboardFireFox: false },
        views: { pinnedViews: [], userViews: [], defaultViewId: '' },
        itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
      } as UserDataModelValue;

      userSettingsSubject.next(vm);

      expect(service.userAppData).toBeDefined();
      expect(service.userAppData.id).toEqual('new-id');
      // loadFromDto sets value = dto (the full DTO object), so value should reference the emitted vm
      expect(service.userAppData.value).toBe(vm);
      expect(service.getSettings()).toBeDefined();
    });
  });
});
