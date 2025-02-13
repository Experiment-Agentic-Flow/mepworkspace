import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import {
  TrimbleLibrarySearchConfig,
  TrimbleLibrarySearchConfigFactory,
} from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { LibraryTakeoffSearchConfigFactoryService } from './library-takeoff-search-config-factory.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TrimbleLibraryApi } from '@hcworkspace/shared/estimating/content-provider/trimble-library/api';
import { ItemLibraryApi } from '@hcworkspace/shared/estimating/content-provider/item-library/api';

describe('LibraryTakeoffSearchConfigFactoryService ', () => {
  const libraryConfig = { providerKey: 'ItemLibrary' } as any;
  const trimbleLibrarySearchConfig = {
    providerKey: 'TopazComponent',
    searchAdapter: {} as TrimbleLibrarySearchAdapter,
  } as TrimbleLibrarySearchConfig;

  let subject: LibraryTakeoffSearchConfigFactoryService;
  let featureFlagsApi: FeatureFlagsApi;
  let applicationSettingsApi: ApplicationSettingsApi;
  let trimbleLibraryApi: TrimbleLibraryApi;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: new BehaviorSubject({ industry: DiscriminatorIndustry.Electrical } as any),
    });

    const itemLibraryApi = MockService(ItemLibrarySearchConfigFactory, {
      getSearchConfig: () => of(libraryConfig),
    });
    trimbleLibraryApi = MockService(TrimbleLibraryApi, {
      getSearchConfig: () => of(trimbleLibrarySearchConfig),
    });
    featureFlagsApi = MockService(FeatureFlagsApi, {
      isUkLicenseFlag$: new BehaviorSubject(false),
    });

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region),
    });

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffSearchConfigFactoryService,
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: ItemLibraryApi, useFactory: () => itemLibraryApi },
        { provide: TrimbleLibraryApi, useValue: trimbleLibraryApi },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
      ],
    });
    subject = TestBed.inject(LibraryTakeoffSearchConfigFactoryService);
  });

  describe('getSearchConfigs ', () => {
    [
      {
        topazProvider: TopazComponentProvider.ElectricalUK,
        laborUnits: LaborUnits.TrimbleLabor,
        region: 'UK' as Region,
        industry: DiscriminatorIndustry.Electrical,
      },
      {
        topazProvider: TopazComponentProvider.MechanicalUK,
        laborUnits: LaborUnits.TrimbleLabor,
        region: 'UK' as Region,
        industry: DiscriminatorIndustry.Mechanical,
      },
    ].forEach((testCase) => {
      it(`should provide Item Library configuration and Trimble Library Configuration for UK ${testCase.industry} when the license is UK, the UK Discovery flag is enabled and the estimate industry is ${testCase.industry}`, () => {
        const expectedConfigs = [trimbleLibrarySearchConfig, libraryConfig];

        featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(true);
        jest.spyOn(applicationSettingsApi, 'region').mockReturnValue(testCase.region);
        jest.spyOn(trimbleLibraryApi, 'getSearchConfig').mockImplementation((provider, laborUnits, region) => {
          if (provider === testCase.topazProvider && laborUnits === testCase.laborUnits && region === testCase.region) {
            return of(trimbleLibrarySearchConfig);
          }
          return of(null);
        });
        estimatesApi.selectedEstimate$ = of({ industry: testCase.industry } as Estimate);

        let actualConfigs: ContentSearchProviderConfig[];
        subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

        expect(actualConfigs.length).toEqual(2);
        expect(actualConfigs).toEqual(expectedConfigs);
      });
    });

    [
      {
        topazProvider: TopazComponentProvider.ElectricalNA,
        laborUnits: LaborUnits.TrimbleLabor,
        region: 'US' as Region,
        industry: DiscriminatorIndustry.Electrical,
      },
      {
        topazProvider: TopazComponentProvider.MechanicalNA,
        laborUnits: LaborUnits.TrimbleLabor,
        region: 'US' as Region,
        industry: DiscriminatorIndustry.Mechanical,
      },
    ].forEach((testCase) => {
      it(`should provide Item Library configuration and Trimble Library Configuration for US ${testCase.industry} and the estimate industry is ${testCase.industry}`, () => {
        const expectedConfigs = [trimbleLibrarySearchConfig, libraryConfig];

        jest.spyOn(applicationSettingsApi, 'region').mockReturnValue(testCase.region);
        jest.spyOn(trimbleLibraryApi, 'getSearchConfig').mockImplementation((provider, laborUnits, region) => {
          if (provider === testCase.topazProvider && laborUnits === testCase.laborUnits && region === testCase.region) {
            return of(trimbleLibrarySearchConfig);
          }
          return of(null);
        });
        estimatesApi.selectedEstimate$ = of({
          industry: testCase.industry,
          laborUnits: testCase.laborUnits,
        } as Estimate);

        let actualConfigs: ContentSearchProviderConfig[];
        subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

        expect(actualConfigs.length).toEqual(2);

        expect(actualConfigs).toEqual(expectedConfigs);
      });
    });
  });
});
