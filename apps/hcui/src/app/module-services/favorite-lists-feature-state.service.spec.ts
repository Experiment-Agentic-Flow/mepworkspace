import { TestBed } from '@angular/core/testing';
import {
  TopazComponentContentProvider,
  TrimbleLibraryAssembliesContentProvider,
  WorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  ItemLibraryContentProvider,
  ItemLibrarySearchConfigFactory,
} from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import {
  TrimbleLibrarySearchConfig,
  TrimbleLibrarySearchConfigFactory,
} from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { FavoriteListsFeatureStateService } from './favorite-lists-feature-state.service';
import { signal } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

describe('FavoriteListsFeatureStateService', () => {
  const itemLibraryConfig = { providerKey: 'ItemLibrary' } as ContentSearchProviderConfig;
  const assembliesConfig = { providerKey: 'Assemblies' } as ContentSearchProviderConfig;
  const workbenchAssembliesConfig = { providerKey: 'WorkbenchAssemblies' } as ContentSearchProviderConfig;
  const trimbleLibrarySearchConfig = {
    providerKey: 'TopazComponent',
    searchAdapter: {} as TrimbleLibrarySearchAdapter,
  } as TrimbleLibrarySearchConfig;

  let subject: FavoriteListsFeatureStateService;
  let topazComponentContentProvider: TopazComponentContentProvider;
  let itemLibraryProvider: ItemLibraryContentProvider;
  let trimbleLibraryAssembliesContentProvider: TrimbleLibraryAssembliesContentProvider;
  let workbenchAssembliesContentProvider: WorkbenchAssembliesContentProvider;
  let trimbleLibraryComponentSearchConfigFactory: TrimbleLibrarySearchConfigFactory;
  let componentSearchConfigFactory: ComponentSearchConfigFactory;
  let topazAssembliesSearchConfigFactory: TopazAssembliesSearchConfigFactory;
  let workbenchAssembliesSearchConfigFactory: WorkbenchAssembliesSearchConfigFactory;
  let itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory;

  let featureFlagsApi: FeatureFlagsApi;
  let applicationSettingsApi: ApplicationSettingsApi;

  beforeEach(() => {
    topazComponentContentProvider = MockService(TopazComponentContentProvider);
    itemLibraryProvider = MockService(ItemLibraryContentProvider);
    trimbleLibraryAssembliesContentProvider = MockService(TrimbleLibraryAssembliesContentProvider);
    workbenchAssembliesContentProvider = MockService(WorkbenchAssembliesContentProvider);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      isUkLicenseFlag$: new BehaviorSubject(false),
    });

    itemLibrarySearchConfigFactory = MockService(ItemLibrarySearchConfigFactory, {
      getSearchConfig: () => of(itemLibraryConfig),
    });

    componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);
    topazAssembliesSearchConfigFactory = MockService(TopazAssembliesSearchConfigFactory);
    workbenchAssembliesSearchConfigFactory = MockService(WorkbenchAssembliesSearchConfigFactory);
    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal<Region>('UK'),
      applicationSettings$: of({} as ApplicationSettings),
    });
    trimbleLibraryComponentSearchConfigFactory = MockService(TrimbleLibrarySearchConfigFactory, {
      getSearchConfig: () => of(trimbleLibrarySearchConfig),
    });

    TestBed.configureTestingModule({
      providers: [
        FavoriteListsFeatureStateService,
        { provide: TopazComponentContentProvider, useValue: topazComponentContentProvider },
        { provide: ItemLibraryContentProvider, useValue: itemLibraryProvider },
        { provide: TrimbleLibraryAssembliesContentProvider, useValue: trimbleLibraryAssembliesContentProvider },
        { provide: WorkbenchAssembliesContentProvider, useValue: workbenchAssembliesContentProvider },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: ItemLibrarySearchConfigFactory, useValue: itemLibrarySearchConfigFactory },
        { provide: ComponentSearchConfigFactory, useValue: componentSearchConfigFactory },
        { provide: TopazAssembliesSearchConfigFactory, useValue: topazAssembliesSearchConfigFactory },
        { provide: WorkbenchAssembliesSearchConfigFactory, useValue: workbenchAssembliesSearchConfigFactory },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: TrimbleLibrarySearchConfigFactory, useValue: trimbleLibraryComponentSearchConfigFactory },
      ],
    });

    subject = TestBed.inject(FavoriteListsFeatureStateService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });

  describe('isUkLicense$', () => {
    it('should provide the isUkLicense flag', () => {
      const emits = [];
      subject.isUkLicense$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(false);
    });
  });

  describe('assemblyProviders$', () => {
    it('should provide a list of all the available assembly providers', () => {
      const expectedProviders = [trimbleLibraryAssembliesContentProvider, workbenchAssembliesContentProvider];

      let actualProviders;
      subject.assemblyProviders$.subscribe((providers) => (actualProviders = providers));

      expect(actualProviders).toEqual(expectedProviders);
    });
  });

  describe('componentProviders$', () => {
    it('should provide a list of all the available component providers', () => {
      const expectedProviders = [topazComponentContentProvider, itemLibraryProvider];

      let actualProviders;
      subject.componentProviders$.subscribe((providers) => (actualProviders = providers));

      expect(actualProviders).toEqual(expectedProviders);
    });
  });

  describe('getSearchConfigs$', () => {
    it('should provide Trimble Library, Item Library and Assembly configuration for UK when the license is UK', () => {
      const expectedConfigs = [
        trimbleLibrarySearchConfig,
        assembliesConfig,
        workbenchAssembliesConfig,
        itemLibraryConfig,
      ];

      featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(true);

      jest
        .spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
        .mockImplementation((provider, laborUnits, region) => {
          if (provider === TopazComponentProvider.UK && laborUnits === LaborUnits.TrimbleLabor && region === 'UK') {
            return of(trimbleLibrarySearchConfig);
          }
          return of(null);
        });

      jest.spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig').mockImplementation((provider) => {
        if (provider === TopazAssembliesProvider.UK) {
          return of(assembliesConfig);
        }
        return of(null);
      });

      jest
        .spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig')
        .mockImplementation(() => of(workbenchAssembliesConfig));

      jest.spyOn(itemLibrarySearchConfigFactory, 'getSearchConfig').mockImplementation((region) => {
        if (region === 'UK') {
          return of(itemLibraryConfig);
        }
        return of(null);
      });

      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(4);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Trimble Library, Item Library and Assembly configuration for NA when the license is not UK', () => {
      const expectedConfigs = [
        trimbleLibrarySearchConfig,
        assembliesConfig,
        workbenchAssembliesConfig,
        itemLibraryConfig,
      ];

      featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(false);
      jest.spyOn(applicationSettingsApi, 'region').mockReturnValue('US');

      jest
        .spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
        .mockImplementation((provider, laborUnits, region) => {
          if (provider === TopazComponentProvider.NA && laborUnits === LaborUnits.TrimbleLabor && region === 'US') {
            return of(trimbleLibrarySearchConfig);
          }
          return of(null);
        });

      jest.spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig').mockImplementation((provider) => {
        if (provider === TopazAssembliesProvider.NA) {
          return of(assembliesConfig);
        }
        return of(null);
      });

      jest
        .spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig')
        .mockImplementation(() => of(workbenchAssembliesConfig));

      jest.spyOn(itemLibrarySearchConfigFactory, 'getSearchConfig').mockImplementation((region) => {
        if (region === 'US') {
          return of(itemLibraryConfig);
        }
        return of(null);
      });
      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(4);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Item Library, Assembly, Topaz NA configuration and Workbench assemblies configuration when the license features have FEA-MEP-CRAFTTABLE', () => {
      const expectedConfigs = [
        trimbleLibrarySearchConfig,
        assembliesConfig,
        workbenchAssembliesConfig,
        itemLibraryConfig,
      ];

      jest.spyOn(applicationSettingsApi, 'region').mockReturnValue('US');

      jest
        .spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
        .mockImplementation((provider, laborUnits, region) => {
          if (provider === TopazComponentProvider.NA && laborUnits === LaborUnits.TrimbleLabor && region === 'US') {
            return of(trimbleLibrarySearchConfig);
          }
          return of(null);
        });

      jest.spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig').mockImplementation((provider) => {
        if (provider === TopazAssembliesProvider.NA) {
          return of(assembliesConfig);
        }
        return of(null);
      });

      jest
        .spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig')
        .mockImplementation(() => of(workbenchAssembliesConfig));

      jest.spyOn(itemLibrarySearchConfigFactory, 'getSearchConfig').mockImplementation((region) => {
        if (region === 'US') {
          return of(itemLibraryConfig);
        }
        return of(null);
      });

      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(4);
      expect(actualConfigs).toEqual(expectedConfigs);
    });
  });
});
