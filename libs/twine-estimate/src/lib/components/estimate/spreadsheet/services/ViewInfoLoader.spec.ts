import { of } from 'rxjs';
import { async, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

import { ViewInfoLoader } from './ViewInfoLoader';
import { ViewInfoKeys } from "../view/ViewInfo";
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { UserAppDataViewModel } from 'libs/twine-estimate/src/lib/models/user-app-data-model';

describe('ViewInfoLoader', () => {
    beforeEach(async(() => {
        const settingsServiceFacade = <any>{
            get userAppData$() {
              return of({});
            },
            saveUserAppSettings: () => { }
          }

        TestBed.configureTestingModule({
            imports: [TranslocoTestingModule],
            providers: [{ provide: ApplicationSettingsFacade, useFactory: () => settingsServiceFacade }]
        }).compileComponents();
    }));

    it('dataLoaded', () => {
        let subject = new ViewInfoLoader(TestBed.get(TranslocoService), TestBed.get(ApplicationSettingsFacade));
        expect(subject).toBeDefined();

        let data = new UserAppDataViewModel();
        // No value
        subject.dataLoaded(data);
        expect(data.value.settings[subject.settingsSection]).toBeDefined();

        data.value.settings = undefined;
        // No settings
        subject.dataLoaded(data);
        expect(data.value.settings[subject.settingsSection]).toBeDefined();

        data.value.settings[subject.settingsSection] = undefined;
        // No Views
        subject.dataLoaded(data);
        expect(data.value.settings[subject.settingsSection]).toBeDefined();

        data.value.settings[subject.settingsSection][subject.settingsKey] = undefined;
        // No UserViews
        subject.dataLoaded(data);
        expect(data.value.settings[subject.settingsSection][subject.settingsKey]).toBeDefined();

        data.value.settings[subject.settingsSection][subject.defaultViewKey] = undefined;
        // No DefaultView
        subject.dataLoaded(data);
        expect(data.value.settings[subject.settingsSection][subject.defaultViewKey]).toBeDefined();

        subject.dataLoaded(data);
        expect(data.value.settings[subject.settingsSection][subject.settingsKey]).toBeDefined();
        expect(data.value.settings[subject.settingsSection][subject.defaultViewKey]).toBe(ViewInfoKeys.Takeoff);
        expect(subject.getDefaultViewId()).toBe(ViewInfoKeys.Takeoff);
    });

    // Other tests are covered elsewhere
});
