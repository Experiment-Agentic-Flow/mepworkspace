import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ApplicationSettings, Discriminator } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/api';
import {
  TOPAZ_ASSEMBLIES_PROVIDER_KEY,
  TopazAssembliesProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { AssembliesContentSearchConfigFactoryService } from './assemblies-content-search-config-factory.service';

describe('AssembliesContentSearchConfigFactoryService ', () => {
  let featureFlagsApi: FeatureFlagsApi;
  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      isUkLicenseFlag$: new BehaviorSubject(false),
    });
    const featureScopeName = 'topazAssembliesContentProvider';
    const estimatesApi = {
      selectedEstimate$: of(<any>{}),
    };
    const appSettingsApiStub = {
      get applicationSettings$() {
        return of({ region: Discriminator.US } as ApplicationSettings);
      },
    };

    const workbenchAssembliesApi = {
      getSearchConfig: () => of(<any>{}),
    };

    const topazAssembliesApi = {
      getSearchConfig: () => of(<any>{}),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        AssembliesContentSearchConfigFactoryService,
        { provide: TopazAssembliesApi, useFactory: () => topazAssembliesApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: ApplicationSettingsApi, useFactory: () => appSettingsApiStub },
        { provide: WorkbenchAssembliesApi, useFactory: () => workbenchAssembliesApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    });
  });

  describe('assemblyLibrarySearchProviderConfigs$', () => {
    it('should provide Assembly configuration for UK and all custom assemblies when the license is UK', () => {
      featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(true);
      const topazAssembliesApi = TestBed.inject(TopazAssembliesApi);
      const topazAssembliesSearchConfig = {
        providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      jest.spyOn(topazAssembliesApi, 'getSearchConfig').mockImplementation((provider) => {
        if (provider === TopazAssembliesProvider.UK) {
          return of(topazAssembliesSearchConfig);
        }
        return of(null);
      });

      const workbenchAssembliesSearchConfig = {
        providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      const workbenchAssembliesApi = TestBed.inject(WorkbenchAssembliesApi);
      jest.spyOn(workbenchAssembliesApi, 'getSearchConfig').mockReturnValue(of(workbenchAssembliesSearchConfig));

      const subject = TestBed.inject(AssembliesContentSearchConfigFactoryService);
      const emits = [];

      subject.getAssemblyLibrarySearchConfigs().subscribe((providerConfigs) => emits.push(providerConfigs));

      expect(emits[0]).toEqual([topazAssembliesSearchConfig, workbenchAssembliesSearchConfig]);
    });

    it('should provide Assembly configuration for NA and all custom assemblies when the license is not UK', () => {
      featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(false);
      const topazAssembliesApi = TestBed.inject(TopazAssembliesApi);
      const topazAssembliesSearchConfig = {
        providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      jest.spyOn(topazAssembliesApi, 'getSearchConfig').mockImplementation((provider) => {
        if (provider === TopazAssembliesProvider.NA) {
          return of(topazAssembliesSearchConfig);
        }
        return of(null);
      });

      const workbenchAssembliesSearchConfig = {
        providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      const workbenchAssembliesApi = TestBed.inject(WorkbenchAssembliesApi);
      jest.spyOn(workbenchAssembliesApi, 'getSearchConfig').mockReturnValue(of(workbenchAssembliesSearchConfig));

      const subject = TestBed.inject(AssembliesContentSearchConfigFactoryService);
      const emits = [];

      subject.getAssemblyLibrarySearchConfigs().subscribe((providerConfigs) => emits.push(providerConfigs));

      expect(emits[0]).toEqual([topazAssembliesSearchConfig, workbenchAssembliesSearchConfig]);
    });
  });
});
