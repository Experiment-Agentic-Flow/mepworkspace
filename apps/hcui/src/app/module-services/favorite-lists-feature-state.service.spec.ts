import { TestBed } from '@angular/core/testing';
import {
  AssembliesContentProvider,
  TopazComponentContentProvider,
  WorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  ItemLibraryContentProvider,
  ItemLibrarySearchConfigFactory,
} from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import {
  ComponentSearchConfigFactory,
  TopazComponentSearchConfig,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import {
  TrimbleLibrarySearchConfig,
  TrimbleLibrarySearchConfigFactory,
} from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { FavoriteListsFeatureStateService } from './favorite-lists-feature-state.service';

describe('FavoriteListsFeatureStateService', () => {
  const topazComponentConfig = { providerKey: 'TopazComponent' } as TopazComponentSearchConfig;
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
  let assembliesContentProvider: AssembliesContentProvider;
  let workbenchAssembliesContentProvider: WorkbenchAssembliesContentProvider;
  let trimbleLibraryComponentSearchConfigFactory: TrimbleLibrarySearchConfigFactory;
  let componentSearchConfigFactory: ComponentSearchConfigFactory;
  let topazAssembliesSearchConfigFactory: TopazAssembliesSearchConfigFactory;
  let workbenchAssembliesSearchConfigFactory: WorkbenchAssembliesSearchConfigFactory;
  let applicationSettingsFacade: ApplicationSettingsFacade;
  let itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory;

  let featureFlagsApi: FeatureFlagsApi;
  let licenseFacade: LicenseFacade;

  beforeEach(() => {
    topazComponentContentProvider = MockService(TopazComponentContentProvider);
    itemLibraryProvider = MockService(ItemLibraryContentProvider);
    assembliesContentProvider = MockService(AssembliesContentProvider);
    workbenchAssembliesContentProvider = MockService(WorkbenchAssembliesContentProvider);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      isUkLicenseFlag$: new BehaviorSubject(false),
      featureTopazUserPricing$: new BehaviorSubject(false),
    });

    licenseFacade = MockService(LicenseFacade, {
      license$: of({ features: [] } as TrimbleLicense),
    });

    itemLibrarySearchConfigFactory = MockService(ItemLibrarySearchConfigFactory, {
      getSearchConfig: () => of(itemLibraryConfig),
    });

    componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);
    topazAssembliesSearchConfigFactory = MockService(TopazAssembliesSearchConfigFactory);
    workbenchAssembliesSearchConfigFactory = MockService(WorkbenchAssembliesSearchConfigFactory);
    applicationSettingsFacade = MockService(ApplicationSettingsFacade, {
      applicationSettings$: new BehaviorSubject({} as any),
    });
    trimbleLibraryComponentSearchConfigFactory = MockService(TrimbleLibrarySearchConfigFactory, {
      getSearchConfig: () => of(trimbleLibrarySearchConfig),
    });

    TestBed.configureTestingModule({
      providers: [
        FavoriteListsFeatureStateService,
        { provide: TopazComponentContentProvider, useValue: topazComponentContentProvider },
        { provide: ItemLibraryContentProvider, useValue: itemLibraryProvider },
        { provide: AssembliesContentProvider, useValue: assembliesContentProvider },
        { provide: WorkbenchAssembliesContentProvider, useValue: workbenchAssembliesContentProvider },
        { provide: ApplicationSettingsFacade, useValue: applicationSettingsFacade },
        { provide: ItemLibrarySearchConfigFactory, useValue: itemLibrarySearchConfigFactory },
        { provide: ComponentSearchConfigFactory, useValue: componentSearchConfigFactory },
        { provide: TopazAssembliesSearchConfigFactory, useValue: topazAssembliesSearchConfigFactory },
        { provide: WorkbenchAssembliesSearchConfigFactory, useValue: workbenchAssembliesSearchConfigFactory },
        { provide: LicenseFacade, useValue: licenseFacade },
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
      const expectedProviders = [assembliesContentProvider, workbenchAssembliesContentProvider];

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

  describe('featureTopazUserPricing$', () => {
    it('should provide Trimble Library, Item Library and Assembly configuration for UK when the license is UK and featureTopazUserPricing is true', () => {
      const expectedConfigs = [trimbleLibrarySearchConfig, assembliesConfig, itemLibraryConfig];

      featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(true);
      featureFlagsApi.featureTopazUserPricing$ = new BehaviorSubject(true);

      spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.UK, LaborUnits.TrimbleLabor)
        .and.returnValue(of(trimbleLibrarySearchConfig));
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.UK)
        .and.returnValue(of(assembliesConfig));

      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(3);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Trimble Library, Item Library and Assembly configuration for NA when the license is not UK and featureTopazUserPricing is true', () => {
      const expectedConfigs = [trimbleLibrarySearchConfig, assembliesConfig, itemLibraryConfig];

      featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(false);
      featureFlagsApi.featureTopazUserPricing$ = new BehaviorSubject(true);

      spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor)
        .and.returnValue(of(trimbleLibrarySearchConfig));
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.NA)
        .and.returnValue(of(assembliesConfig));

      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(3);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Topaz Library, Item Library and Assembly configuration for UK when the license is UK and featureTopazUserPricing is false', () => {
      const expectedConfigs = [topazComponentConfig, assembliesConfig, itemLibraryConfig];

      featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(true);
      featureFlagsApi.featureTopazUserPricing$ = new BehaviorSubject(false);

      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.UK, LaborUnits.TrimbleLabor)
        .and.returnValue(of(topazComponentConfig));
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.UK)
        .and.returnValue(of(assembliesConfig));

      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(3);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Topaz Library, Item Library and Assembly configuration for NA when the license is not UK and featureTopazUserPricing is false', () => {
      const expectedConfigs = [topazComponentConfig, assembliesConfig, itemLibraryConfig];

      featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(false);
      featureFlagsApi.featureTopazUserPricing$ = new BehaviorSubject(false);

      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor)
        .and.returnValue(of(topazComponentConfig));
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.NA)
        .and.returnValue(of(assembliesConfig));

      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(3);
      expect(actualConfigs).toEqual(expectedConfigs);
    });
  });

  describe('getSearchConfigs()', () => {
    it('should provide Item Library, Assembly and Topaz UK configuration when the license is UK, the UK Discovery flag is enabled', () => {
      const expectedConfigs = [topazComponentConfig, assembliesConfig, itemLibraryConfig];

      featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(true);

      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.UK, LaborUnits.TrimbleLabor)
        .and.returnValue(of(topazComponentConfig));
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.UK)
        .and.returnValue(of(assembliesConfig));

      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(3);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Item Library, Assembly and Topaz NA configuration when the license is not UK', () => {
      const expectedConfigs = [topazComponentConfig, assembliesConfig, itemLibraryConfig];

      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor)
        .and.returnValue(of(topazComponentConfig));
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.NA)
        .and.returnValue(of(assembliesConfig));

      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(3);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Item Library, Assembly, Topaz NA configuration and Workbench assemblies configuration when the license features have FEA-MEP-CRAFTTABLE', () => {
      const expectedConfigs = [topazComponentConfig, assembliesConfig, workbenchAssembliesConfig, itemLibraryConfig];

      licenseFacade.license$ = new BehaviorSubject({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);
      applicationSettingsFacade.applicationSettings$ = new BehaviorSubject({
        region: 'US',
      } as ApplicationSettings);

      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor)
        .and.returnValue(of(topazComponentConfig));
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.NA)
        .and.returnValue(of(assembliesConfig));
      spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs()
        .and.returnValue(of(workbenchAssembliesConfig));

      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(4);
      expect(actualConfigs).toEqual(expectedConfigs);
    });
  });
});
