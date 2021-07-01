import { TestBed } from '@angular/core/testing';
import {SharedSettingsFacade} from '@hcworkspace/shared/settings/data-access';
import { SharedSettingsStateService } from './shared-settings-state.service';
import { of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

describe('SharedSettingsStateService', () => {

  const sharedSettingsFacadeStub = <any>{
    isScalesLoading$: of(),
    allScales$: of(),
    allScaleCategories$: of(),
    loadScalesSettings(){}
  };


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedSettingsStateService,
        { provide: SharedSettingsFacade, useFactory: () => sharedSettingsFacadeStub }
      ]
    });
  });
  
  it('loadScales() should call loadScalesSettings()', () => {
    const sharedSettingsFacade = TestBed.inject(SharedSettingsFacade);
    spyOn(sharedSettingsFacade, 'loadScalesSettings');
    const subject: SharedSettingsStateService = TestBed.inject(SharedSettingsStateService);
    subject.loadScales();
    expect(sharedSettingsFacade.loadScalesSettings).toHaveBeenCalled();
  });

});