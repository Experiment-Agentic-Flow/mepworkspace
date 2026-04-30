import { TestBed } from '@angular/core/testing';
import { UserAppDataResolverService } from './userappdata-resolve.service';
import { StateService } from "../../application-services/state.service";
import { of, Observable } from 'rxjs';

describe('UserAppDataResolverService', () => {
  beforeEach(() => {
    const stateServiceStub = {
      get isUserSettingsLoaded$() {
        return of({});
      }
    };

    TestBed.configureTestingModule({
      providers: [
        UserAppDataResolverService,
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    });
  });

  describe('service creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service = TestBed.inject(UserAppDataResolverService);
      expect(service).toBeTruthy();
    });
  });

  describe('resolve', () => {
    it('should call isUserSettingsLoaded$ on resolve', () => {
      const stateService = TestBed.inject(StateService);
      Object.defineProperty(stateService, 'isUserSettingsLoaded$', { get: () => of(true) });

      const service = TestBed.inject(UserAppDataResolverService);
      const emits = [];
      service.resolve().subscribe(result => emits.push(result));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(true);
    });
  });
});
