import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { SettingsResolverService } from './settings-resolver.service';

describe('SettingsResolverService', () => {
  const stateServiceStub = <any> {
    loadUserAppSettings() {},
    userAppDataLoaded$: of()
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    }).compileComponents();
  });

  it('should be created', () => {
    const service: SettingsResolverService = TestBed.inject(SettingsResolverService);
    service.resolve();
    expect(service).toBeTruthy();
  });
});


