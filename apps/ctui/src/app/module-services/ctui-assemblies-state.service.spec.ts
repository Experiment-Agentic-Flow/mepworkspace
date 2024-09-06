import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { CtuiAssembliesStateService } from './ctui-assemblies-state.service';

describe('CtuiAssembliesStateService', () => {
  let featureFlagsFacade: FeatureFlagsFacade;

  beforeEach(() => {
    featureFlagsFacade = MockService(FeatureFlagsFacade);
    featureFlagsFacade.featureFlagData$ = EMPTY;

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
        CtuiAssembliesStateService,
        {
          provide: ContentProviderFactory,
          useValue: MockService(ContentProviderFactory, {
            contentProviders$: of(<ContentProvider[]>[
              { providerKey: 'first', contentSearchConfig: { providerName: 'first' } },
              { providerKey: 'ItemLibrary', contentSearchConfig: { providerName: 'ItemLibrary' } },
            ]),
          }),
        },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: FeatureFlagsFacade, useValue: featureFlagsFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CtuiAssembliesStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedCustomerId$', () => {
    it('should provide the selectedCustomerId', () => {
      const subject = TestBed.inject(CtuiAssembliesStateService);
      const emits = [];
      subject.selectedCustomerId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('accountId');
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(CtuiAssembliesStateService);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });

  describe('contentSearchProvidersConfig$', () => {
    it('should map the content search configuration for each content provider with providerKey different than ItemLibrary and Assemblies', () => {
      const subject = TestBed.inject(CtuiAssembliesStateService);
      const emits = [];
      subject.contentSearchProvidersConfig$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual([{ providerName: 'first' }]);
    });
  });
});
