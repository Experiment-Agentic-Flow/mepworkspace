import { of, throwError } from 'rxjs';
import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

import { ViewInfoLoader } from './view-info-loader';
import { StateService } from "../../../application-services/state.service";
import { ProjectViewService, ProjectViewDto } from "@hcworkspace/ecui/shared/projects/data-access";
import { ViewInfoKeys, ViewInfo, ViewInfoType } from '@hcworkspace/ecui/ui-common';
import { DefaultTwineViews } from "@hcworkspace/ecui/shared/estimates/feature";
import { UserAppDataViewModel, UserAppSettingManager } from '@hcworkspace/ecui/shared/components';

describe('ViewInfoLoader', () => {
    let subject: ViewInfoLoader;

    beforeEach(async() => {
        const stateServiceFacade = <any>{
            get userSettings$() { return of({}); },
            saveUserSettings: () => { }
        }

        const projectViewServiceStub = <any>{
            add(item: any) { return of(item); },
            delete(id: any) { return of(); },
            update(id: string, patch: any) { return of(); }
        };

        const userAppSettingManagerStub = <any>{
            getSettingByKeys(key) {
              return of();
            },
      
            setSettingByKeys(value, key) {},
      
            getSettings() {
              return of({});
            },
          };

        await TestBed.configureTestingModule({
            imports: [
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
            ],
            providers: [
                { provide: StateService, useFactory: () => stateServiceFacade },
                { provide: ProjectViewService, useFactory: () => projectViewServiceStub },
                { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        subject = new ViewInfoLoader(TestBed.inject(TranslocoService), TestBed.inject(UserAppSettingManager), TestBed.inject(StateService));
        subject.projectViewService = TestBed.inject(ProjectViewService);
    });

    it('dataLoaded', () => {
        expect(subject).toBeDefined();

        const data = new UserAppDataViewModel();
        // No value
        subject.userAppDataLoaded(data);
        expect(data.value.settings[subject.settingsSection]).toBeDefined();

        data.value.settings = undefined;
        // No settings
        subject.userAppDataLoaded(data);
        expect(data.value.settings[subject.settingsSection]).toBeDefined();

        data.value.settings[subject.settingsSection] = undefined;
        // No Views
        subject.userAppDataLoaded(data);
        expect(data.value.settings[subject.settingsSection]).toBeDefined();

        data.value.settings[subject.settingsSection][subject.settingsKey] = undefined;
        // No UserViews
        subject.userAppDataLoaded(data);
        expect(data.value.settings[subject.settingsSection][subject.settingsKey]).toBeDefined();

        data.value.settings[subject.settingsSection][subject.defaultViewKey] = undefined;
        // No DefaultView
        subject.userAppDataLoaded(data);
        expect(data.value.settings[subject.settingsSection][subject.defaultViewKey]).toBeDefined();

        data.value.settings[subject.settingsSection][subject.settingsKey] = 
            [{id: "1", name: "UV1", type: "User"}, {id: "2", name: "PV1", type: "Project"}, {id: "3", name: "UV1", type: "User"}];
        subject.userAppDataLoaded(data);

        expect(data.value.settings[subject.settingsSection][subject.settingsKey]).toBeDefined();
        expect(data.value.settings[subject.settingsSection][subject.defaultViewKey]).toBe(ViewInfoKeys.Takeoff);
        expect(subject.getDefaultViewId()).toBe(ViewInfoKeys.Takeoff);
        expect(subject.getViewInfoList(undefined).length).toBe(11);

        const dtv = new DefaultTwineViews(TestBed.inject(TranslocoService), [], [], [], []);
        dtv.languageChanged();
        subject.updateTwineViews(dtv);

        subject.setDefaultViewId(ViewInfoKeys.Takeoff);
    });

    it('can restore TV', () => {
        const views = subject.getViewInfoList(undefined);
        const tv1 = views[0];
        const tv2 = subject.restoreView(tv1);
        expect(tv1.name).toBe(tv2.name);
    });

    it('can CRUD UV', () => {
        const views = subject.getViewInfoList(undefined);
        expect(views).toBeDefined();
        expect(views.length).toBe(10);

        // Clone TV since they aren't
        const tv = ViewInfo.deepClone(views[0]);
        tv.type = ViewInfoType.User;
        subject.addViewInfo(tv);
        expect(subject.getById(tv.id, tv.type)).toBeDefined();

        tv.name = "UV1";
        subject.updateViewInfo(tv);

        const oldName = tv.name;
        tv.name = "UV2";
        expect(subject.restoreView(tv).name).toBe(oldName);

        subject.deleteViewInfo(tv);
        expect(subject.getById(tv.id, tv.type)).toBeUndefined();
    });

    it('can CRUD PV', () => {
        const dto = new ProjectViewDto();
        dto.projectId = "projectId";
        dto.value = JSON.stringify({id:'1', name:'PV1', type:'Project'});
        const views = subject.getViewInfoList([dto]);

        const tv = ViewInfo.deepClone(views[0]);
        tv.type = ViewInfoType.Project;

        subject.addViewInfo(tv);
        expect(subject.getById(tv.id, tv.type)).toBeDefined();

        const stub = TestBed.inject(ProjectViewService);
        spyOn(stub, 'add').and.returnValue(throwError('error') as any);
        subject.addViewInfo(tv);

        tv.name = "PV1";
        subject.updateViewInfo(tv);

        spyOn(stub, 'update').and.returnValue(throwError('error') as any);
        subject.updateViewInfo(tv);
        
        subject.deleteViewInfo(tv);
        expect(subject.getById(tv.id, tv.type)).toBeUndefined();

        spyOn(stub, 'delete').and.returnValue(throwError('error') as any);
        subject.deleteViewInfo(tv);
    });

    it('should save Reprice Estimate Items Selections',()=>{
        let spy = spyOn(TestBed.inject(UserAppSettingManager), "setSettingByKeys");
        subject.saveRepriceEstimateItemsSelections(["id"]);
        expect(spy).toHaveBeenCalled();
    })
    // Other tests are covered elsewhere
});
