import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
// import { StateService } from '../application-services/state.service';
import { SettingsResolverService } from './settings-resolver.service';
import { SharedSettingsFacade} from '../../../../data-access/src/lib/+state/shared-settings.facade';


describe('SettingsResolverService', () => {
  const sharedSettingsFacadeStub = <any> {
    loadUserSettings() {},
    userAppDataLoaded$: of()
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: SharedSettingsFacade, useFactory: () => sharedSettingsFacadeStub }
      ]
    }).compileComponents();
  });

  it('should be created', () => {
    const service: SettingsResolverService = TestBed.inject(SettingsResolverService);
    service.resolve();
    expect(service).toBeTruthy();
  });
});


