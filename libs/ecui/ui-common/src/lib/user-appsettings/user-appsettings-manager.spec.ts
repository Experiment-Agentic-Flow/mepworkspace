import { HttpClientTestingModule } from "@angular/common/http/testing";
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { Store, StoreModule } from "@ngrx/store";
import { of, Subject } from "rxjs";
import { StateService } from "../application-services/state.service";
import { UserAppDataViewModel, UserDataModelValue } from "@hcworkspace/ecui/ui-common-model";
import { UserAppSettingManager } from "./user-appsettings-manager";

describe(UserAppSettingManager.name, () => {

    const stateServiceStub = <any>{
        userSettings$ : of({
            id:'1',
            value: {
                addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', browseByWbsHierarchyId: '1' },
                application: { dontAskClipboardFireFox: false},
                views: { pinnedViews: [], userViews: [], defaultViewId: "" },
                itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
            }
        }),
        saveUserSettings: () => { },
        updateUserSettings: () => { },
    };

    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                StoreModule.forRoot({})
            ],
            providers: [
                UserAppSettingManager,
                { provide: Store },
                { provide: StateService, useFactory: () => stateServiceStub },
                provideZoneChangeDetection()
            ]
        }).compileComponents();
    });

    it('should be created', () => {
        const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
        expect(service).toBeTruthy();
    });

    it('should get Setting', () => {
        const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
        const stateservice: StateService = TestBed.inject(StateService);
        jest.spyOn(stateservice, 'updateUserSettings');

        const vm = new UserAppDataViewModel();
        vm.id = '1';
        vm.value = {
            addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', browseItemsByWbsHierarchyId: '1' },
            application: { dontAskClipboardFireFox: false},
            views: { pinnedViews: [], userViews: [], defaultViewId: "" },
            itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
        } as UserDataModelValue;

        service.userAppData = vm;
        service.getSettingByKeys('new');
        service.setSettingByKeys('', 'key 1');

        expect(service.getSettings()).toBeDefined();
        expect(stateservice.updateUserSettings).toHaveBeenCalled();
    });

    it('should set Setting', () => {
      const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
      const stateservice: StateService = TestBed.inject(StateService);

      jest.spyOn(service, 'getSettings');

      const vm = new UserAppDataViewModel();
      vm.id = '1';
      vm.value = {
          addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', browseItemsByWbsHierarchyId: '1' },
          application: { dontAskClipboardFireFox: false},
          views: { pinnedViews: [], userViews: [], defaultViewId: "" },
          itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
      } as UserDataModelValue;

      service.userAppData = undefined;
      service.setSettingByKeys('', 'key 1');

      expect(service.getSettings).toHaveBeenCalled();
  });

    it('should get latest setting', () => {
        const stateservice: StateService = TestBed.inject(StateService);
        jest.spyOn(stateservice, 'updateUserSettings');
        
        const vm = new UserAppDataViewModel();
        vm.id = 'new-id';
        vm.value = {
            addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', browseItemsByWbsHierarchyId: '1' },
            application: { dontAskClipboardFireFox: false},
            views: { pinnedViews: [], userViews: [], defaultViewId: "" },
            itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
        } as UserDataModelValue;
        
        const userSettingsSubject = new Subject<UserAppDataViewModel>();         
        stateservice.userSettings$ = userSettingsSubject;      
        
        const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);

        userSettingsSubject.next(vm);
        expect(service.getSettings()).toBeDefined();
        expect(service.userAppData.id).toEqual('new-id');
    });
});
