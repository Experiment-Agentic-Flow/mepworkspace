import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable } from 'rxjs';

import * as MepGridViewsActions from './mep-grid-views.actions';
import { MepGridViewsEffects } from './mep-grid-views.effects';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { ApplicationSettingsGroupConfig } from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { HttpClientModule } from '@angular/common/http';

const applicationSettingsGroupConfig: ApplicationSettingsGroupConfig = <any>{
  applicationSettingsURI: 'https://dev-applicationSettingsTest',
};

describe('MepGridViewsEffects', () => {
  let actions: Observable<Action>;
  let effects: MepGridViewsEffects;

  let applicationSettingsGroupServiceStub = <any>{
    getAllApplicationSettingsGroups() {},
    getApplicationSettingById() {},
    saveApplicationSettingsGroup() {},
    updateApplicationSettingById() {},
    deleteApplicationSettingsGroup() {},
    isApplicationSettingsGroupExists() {},
  };

  let toastServiceStub = <any>{
    success() {},
  };

  let translocoServiceStub = <any>{
    translate() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [
        MepGridViewsEffects,
        provideMockActions(() => actions),
        provideMockStore(),
        { provide: ApplicationSettingsGroupConfig, useFactory: () => applicationSettingsGroupConfig },
        { provide: applicationSettingsGroupServiceStub, useFactory: () => applicationSettingsGroupServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    });

    effects = TestBed.inject(MepGridViewsEffects);
  });

  it('should be created', () => {});
});
