import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { FavoriteListsFeatureStateService } from './favorite-lists-feature-state.service';
import { MockService } from 'ng-mocks';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import {
  AssembliesContentProvider,
  DiscoveryNAContentProvider,
  DiscoveryUKContentProvider,
  ItemLibraryContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';

describe('FavoriteListsFeatureStateService', () => {
  const libraryConfig = { providerKey: 'ItemLibrary' } as any;

  beforeEach(() => {
    const naContentProvider = MockService(DiscoveryNAContentProvider);
    const ukContentProvider = MockService(DiscoveryUKContentProvider);
    const itemLibraryProvider = MockService(ItemLibraryContentProvider);
    const assembliesContentProvider = MockService(AssembliesContentProvider);

    const licenseFacade = MockService(LicenseFacade, {
      isUkLicenseFlag$: new BehaviorSubject(false),
      featureHvacIndustry$: of(false),
    });

    const itemLibrarySearchConfigFactory = MockService(ItemLibrarySearchConfigFactory, {
      getSearchConfig: () => of(libraryConfig),
    });

    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);

    const topazAssembliesSearchConfigFactory = MockService(TopazAssembliesSearchConfigFactory);

    const applicationSettingsFacadeStub = MockService(ApplicationSettingsFacade, {
      applicationSettings$: new BehaviorSubject({} as any),
    });

    TestBed.configureTestingModule({
      providers: [
        FavoriteListsFeatureStateService,
        { provide: DiscoveryNAContentProvider, useFactory: () => naContentProvider },
        { provide: DiscoveryUKContentProvider, useFactory: () => ukContentProvider },
        { provide: ItemLibraryContentProvider, useFactory: () => itemLibraryProvider },
        { provide: AssembliesContentProvider, useFactory: () => assembliesContentProvider },

        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: ItemLibrarySearchConfigFactory, useFactory: () => itemLibrarySearchConfigFactory },
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
        { provide: TopazAssembliesSearchConfigFactory, useFactory: () => topazAssembliesSearchConfigFactory },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(FavoriteListsFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });

  describe('isUkLicense$', () => {
    it('should provide the isUkLicense flag', () => {
      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      const emits = [];
      subject.isUkLicense$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(false);
    });
  });

  describe('assemblyProviders$', () => {
    it('should provide a list of all the available assembly providers', () => {
      const expectedProviders = [
        TestBed.inject(AssembliesContentProvider),
      ];

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualProviders;
      subject.assemblyProviders$.subscribe((providers) => (actualProviders = providers));

      expect(actualProviders).toEqual(expectedProviders);
    });
  });

  describe('componentProviders$', () => {
    it('should provide a list of all the available component providers', () => {
      const expectedProviders = [
        TestBed.inject(DiscoveryNAContentProvider),
        TestBed.inject(DiscoveryUKContentProvider),
        TestBed.inject(ItemLibraryContentProvider),
      ];

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualProviders;
      subject.componentProviders$.subscribe((providers) => (actualProviders = providers));

      expect(actualProviders).toEqual(expectedProviders);
    });
  });

  describe('getSearchConfigs()', () => {
    it('should provide Item Library and Topaz UK configuration when the license is UK, the UK Discovery flag is enabled', () => {
      const componentConfig = { provider: 'TopazComponent' } as any;
      const assembliesConfig = { provider: 'Assemblies' } as any;
      const expectedConfigs = [componentConfig, assembliesConfig, libraryConfig];

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = new BehaviorSubject({
        selectedIndustries: ['Electrical'],
      } as any);

      const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.UK)
        .and.returnValue(of(componentConfig));
      const topazAssembliesSearchConfigFactory = TestBed.inject(TopazAssembliesSearchConfigFactory);
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.UK)
        .and.returnValue(of(assembliesConfig));

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(3);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Item Library and Topaz NA configuration when the license is not UK', () => {
      const componentConfig = { provider: 'TopazComponent' } as any;
      const assembliesConfig = { provider: 'Assemblies' } as any;
      const expectedConfigs = [componentConfig, assembliesConfig, libraryConfig];

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = new BehaviorSubject({
        selectedIndustries: ['Electrical', 'HVAC'],
      } as any);

      const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.NA)
        .and.returnValue(of(componentConfig));
      const topazAssembliesSearchConfigFactory = TestBed.inject(TopazAssembliesSearchConfigFactory);
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.NA)
        .and.returnValue(of(assembliesConfig));

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(3);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Item Library and Topaz NA configuration when the license is not UK and HVAC flag enabled', () => {
      const componentConfig = { provider: 'TopazComponent' } as any;
      const assembliesConfig = { provider: 'Assemblies' } as any;
      const expectedConfigs = [componentConfig, assembliesConfig, libraryConfig, libraryConfig];

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureHvacIndustry$ = new BehaviorSubject(true);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = new BehaviorSubject({
        selectedIndustries: ['Electrical', 'HVAC'],
      } as any);

      const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.NA)
        .and.returnValue(of(componentConfig));
      const topazAssembliesSearchConfigFactory = TestBed.inject(TopazAssembliesSearchConfigFactory);
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.NA)
        .and.returnValue(of(assembliesConfig));

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(4);
      expect(actualConfigs).toEqual(expectedConfigs);
    });
  });
});
