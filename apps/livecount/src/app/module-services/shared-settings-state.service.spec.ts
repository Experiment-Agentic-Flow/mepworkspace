import { TestBed } from '@angular/core/testing';
import {SharedSettingsFacade} from '@hcworkspace/shared/settings/data-access';
import { SharedSettingsStateService } from './shared-settings-state.service';
import { of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

describe('SharedSettingsStateService', () => {
  const applicationSettingsStub = <any>{
    userAppData$: of(),
    userAppDataLoaded$: of(),
    loadUserAppSettings() { },
    saveUserAppSettings() { }
  };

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
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsStub },
        { provide: SharedSettingsFacade, useFactory: () => sharedSettingsFacadeStub }
      ]
    });
  });

  it('should call loadUserAppSettings', () => {
    const applicationSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const loadUserAppSettingsSpy = spyOn(applicationSettingsFacade, 'loadUserAppSettings');

    const subject: SharedSettingsStateService = TestBed.inject(SharedSettingsStateService);

    subject.loadUserAppSettings();

    expect(loadUserAppSettingsSpy).toHaveBeenCalled();
  });

  it('should call saveUserAppSettings', () => {
    const applicationSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    const saveUserAppSettingsSpy = spyOn(applicationSettingsFacade, 'saveUserAppSettings');

    const subject: SharedSettingsStateService = TestBed.inject(SharedSettingsStateService);
    const userData: any = {id: '2', value: {
      verticalLength: '',
      adderValue: 0,
      showOnDrawing: true
    }};

    subject.saveUserAppSettings(userData);

    expect(saveUserAppSettingsSpy).toHaveBeenCalled();
  });

  it('loadScales() should call loadScalesSettings()', () => {
    const sharedSettingsFacade = TestBed.inject(SharedSettingsFacade);
    spyOn(sharedSettingsFacade, 'loadScalesSettings');
    const subject: SharedSettingsStateService = TestBed.inject(SharedSettingsStateService);
    subject.loadScales();
    expect(sharedSettingsFacade.loadScalesSettings).toHaveBeenCalled();
  });

});