import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AssembliesSearchConfigFactory } from '../services/factories/assemblies-search-config.factory';
import { AssembliesStateService } from './assemblies-state.service';

describe('AssembliesStateService', () => {
  let featureFlagsApi: FeatureFlagsApi;
  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.featureFlagData$ = EMPTY;

    const customerFacadeStub = {
      get selectedCustomerId$() {
        return of('accountId');
      },
    } as CustomerFacade;

    const applicationSettingsFacadeStub = {
      get applicationSettings$() {
        return of({});
      },
    } as ApplicationSettingsFacade;

    TestBed.configureTestingModule({
      providers: [
        AssembliesStateService,
        { provide: AssembliesSearchConfigFactory, useValue: { getSearchConfigs: () => {} } },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedCustomerId$', () => {
    it('should provide the selectedCustomerId', () => {
      const subject = TestBed.inject(AssembliesStateService);
      const emits = [];
      subject.selectedCustomerId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('accountId');
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(AssembliesStateService);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });
});
