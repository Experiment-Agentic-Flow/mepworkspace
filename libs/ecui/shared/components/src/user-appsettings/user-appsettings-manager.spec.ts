import { HttpClientTestingModule } from "@angular/common/http/testing";
import { ComponentFixture, TestBed, waitForAsync } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { Store, StoreModule } from "@ngrx/store";
import { of } from "rxjs";
import { StateService } from "../application-services/state.service";
import { UserAppDataViewModel, UserDataModelValue } from "../models/user-app-data-model";
import { UserAppSettingManager } from "./user-appsettings-manager";

describe(UserAppSettingManager.name, () => {

    const stateServiceStub = <any>{
        get userSettings$() {
            return of({
                value: {
                    addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', selectedWbsHierarchyId: '1' },
                    settings: { dontAskClipboardFF: false, Views: {} },
                    itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
                }
            });
        },
        saveUserSettings: () => { },
        updateUserSettings: () => { },
    };

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                StoreModule.forRoot({})
            ],
            providers: [
                UserAppSettingManager,
                { provide: Store },
                { provide: StateService, useFactory: () => stateServiceStub },
            ]
        }).compileComponents();
    }));

    it('should be created', () => {
        const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
        expect(service).toBeTruthy();
    });

    it('should get Setting', () => {
        const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
        const stateservice: StateService = TestBed.inject(StateService);
        spyOn(stateservice, 'updateUserSettings');

        expect(service.getSettings()).toBeDefined();
        service.getSettingByKeys('new');
        service.setSettingByKeys('', 'key 1');

        const vm = new UserAppDataViewModel();
        vm.id = '1';
        vm.value = {
            addItemsToEstimateBrowser: { selectedCostLibraryId: '1', selectedCostCenterId: '1', selectedWbsHierarchyId: '1' },
            settings: { dontAskClipboardFF: false, Views: {} },
            itemsOrAssembliesSelections: [{ selectedCostLibraryId: '1', itemsSelected: true }],
        } as UserDataModelValue;

        service.userAppData = vm;
        service.getSettingByKeys('new');
        service.setSettingByKeys('', 'key 1');

        service.userAppData = undefined;
        service.getSettingByKeys('new');
        service.setSettingByKeys('', 'key 1');
        expect(stateservice.updateUserSettings).toHaveBeenCalled();
    });

});