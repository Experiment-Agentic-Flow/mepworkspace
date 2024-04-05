import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { FavoriteListsFeatureStateService } from './favorite-lists-feature-state.service';
import { MockService } from 'ng-mocks';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { ItemLibrarySearchConfigFactory as ItemLibrarySearchConfigFactoryNew } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import {
  AssembliesContentProvider,
  TopazComponentContentProvider,
  ItemLibraryContentProvider,
  WorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { ItemLibraryContentProvider as ItemLibraryContentProviderNew } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('FavoriteListsFeatureStateService', () => {
  const libraryConfig = { providerKey: 'ItemLibrary' } as any;
  const libraryConfigNew = { providerKey: 'ItemLibrary' } as any;

  beforeEach(() => {
    const topazComponentContentProvider = MockService(TopazComponentContentProvider);
    const itemLibraryProvider = MockService(ItemLibraryContentProvider);
    const itemLibraryProviderNew = MockService(ItemLibraryContentProviderNew);
    const assembliesContentProvider = MockService(AssembliesContentProvider);
    const workbenchAssembliesContentProvider = MockService(WorkbenchAssembliesContentProvider);

    const licenseFacade = MockService(LicenseFacade, {
      isUkLicenseFlag$: new BehaviorSubject(false),
      featureHvacIndustry$: of(false),
      featureDevFavouritesNewUX$: of(false),
      featureItemLibraryNew$: of(false),
      license$: of({ features: [] } as TrimbleLicense),
      featureTopazExtendedAttributes$: of(true),
    });

    const itemLibrarySearchConfigFactory = MockService(ItemLibrarySearchConfigFactory, {
      getSearchConfig: () => of(libraryConfig),
    });

    const itemLibrarySearchConfigFactoryNew = MockService(ItemLibrarySearchConfigFactoryNew, {
      getSearchConfig: () => of(libraryConfigNew),
    });

    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);

    const topazAssembliesSearchConfigFactory = MockService(TopazAssembliesSearchConfigFactory);

    const workbenchAssembliesSearchConfigFactory = MockService(WorkbenchAssembliesSearchConfigFactory);

    const applicationSettingsFacadeStub = MockService(ApplicationSettingsFacade, {
      applicationSettings$: new BehaviorSubject({} as any),
    });

    TestBed.configureTestingModule({
      providers: [
        FavoriteListsFeatureStateService,
        { provide: TopazComponentContentProvider, useFactory: () => topazComponentContentProvider },
        { provide: ItemLibraryContentProvider, useFactory: () => itemLibraryProvider },
        { provide: ItemLibraryContentProviderNew, useFactory: () => itemLibraryProviderNew },
        { provide: AssembliesContentProvider, useFactory: () => assembliesContentProvider },
        { provide: WorkbenchAssembliesContentProvider, useFactory: () => workbenchAssembliesContentProvider },

        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: ItemLibrarySearchConfigFactory, useFactory: () => itemLibrarySearchConfigFactory },
        { provide: ItemLibrarySearchConfigFactoryNew, useFactory: () => itemLibrarySearchConfigFactoryNew },
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
        { provide: TopazAssembliesSearchConfigFactory, useFactory: () => topazAssembliesSearchConfigFactory },
        { provide: WorkbenchAssembliesSearchConfigFactory, useFactory: () => workbenchAssembliesSearchConfigFactory },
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
        TestBed.inject(WorkbenchAssembliesContentProvider),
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
        TestBed.inject(TopazComponentContentProvider),
        TestBed.inject(ItemLibraryContentProvider),
      ];

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualProviders;
      subject.componentProviders$.subscribe((providers) => (actualProviders = providers));

      expect(actualProviders).toEqual(expectedProviders);
    });

    it(`should provide a list of all the available component providers, DevFavouritesNewUX flag disabled and ItemLibraryNew flag enabled`, () => {
      const expectedProviders = [
        TestBed.inject(TopazComponentContentProvider),
        TestBed.inject(ItemLibraryContentProvider),
      ];

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureItemLibraryNew$ = new BehaviorSubject(true);

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualProviders;
      subject.componentProviders$.subscribe((providers) => (actualProviders = providers));

      expect(actualProviders).toEqual(expectedProviders);
    });

    it('should provide a list of all the available component providers, DevFavouritesNewUX flag enabled and ItemLibraryNew flag enabled', () => {
      const expectedProviders = [
        TestBed.inject(TopazComponentContentProvider),
        TestBed.inject(ItemLibraryContentProviderNew),
      ];

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevFavouritesNewUX$ = new BehaviorSubject(true);
      licenseFacade.featureItemLibraryNew$ = new BehaviorSubject(true);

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
        .withArgs(TopazComponentProvider.UK, LaborUnits.TrimbleLabor, true)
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
        .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor, true)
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
        .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor, true)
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

    it('should provide workbench assemblies configuartion when the license features have FEA-MEP-CRAFTTABLE', () => {
      const componentConfig = { provider: 'TopazComponent' } as any;
      const assembliesConfig = { provider: 'Assemblies' } as any;
      const workbenchAssembliesConfig = { provider: 'WorkbenchAssemblies' } as any;
      const expectedConfigs = [
        componentConfig,
        assembliesConfig,
        workbenchAssembliesConfig,
        libraryConfig,
        libraryConfig,
      ];

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureHvacIndustry$ = new BehaviorSubject(true);
      licenseFacade.license$ = new BehaviorSubject({ features: ['FEA-MEP-CRAFTTABLE'] } as TrimbleLicense);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = new BehaviorSubject({
        region: 'US',
        selectedIndustries: ['Electrical', 'HVAC'],
      } as ApplicationSettings);

      const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor, true)
        .and.returnValue(of(componentConfig));
      const topazAssembliesSearchConfigFactory = TestBed.inject(TopazAssembliesSearchConfigFactory);
      spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.NA)
        .and.returnValue(of(assembliesConfig));
      const workbenchAssembliesSearchConfigFactory = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(['Electrical', 'Mechanical'])
        .and.returnValue(of(workbenchAssembliesConfig));

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(5);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    [
      { featureDevFavouritesNewUX: false, featureItemLibraryNew: false, itemLibraryConfig: libraryConfig },
      { featureDevFavouritesNewUX: false, featureItemLibraryNew: true, itemLibraryConfig: libraryConfig },
      { featureDevFavouritesNewUX: true, featureItemLibraryNew: false, itemLibraryConfig: libraryConfig },
      { featureDevFavouritesNewUX: true, featureItemLibraryNew: true, itemLibraryConfig: libraryConfigNew },
    ].forEach((testCase) => {
      it(`should provide Item Library and Topaz UK configuration when the license is UK, the UK Discovery flag is enabled, DevFavouritesNewUX flag ${testCase.featureDevFavouritesNewUX} and ItemLibraryNew flag ${testCase.featureItemLibraryNew}`, () => {
        const componentConfig = { provider: 'TopazComponent' } as any;
        const assembliesConfig = { provider: 'Assemblies' } as any;
        const expectedConfigs = [componentConfig, assembliesConfig, testCase.itemLibraryConfig];

        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);
        licenseFacade.featureDevFavouritesNewUX$ = new BehaviorSubject(testCase.featureDevFavouritesNewUX);
        licenseFacade.featureItemLibraryNew$ = new BehaviorSubject(testCase.featureItemLibraryNew);

        const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        applicationSettingsFacade.applicationSettings$ = new BehaviorSubject({
          selectedIndustries: ['Electrical'],
        } as any);

        const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
        spyOn(componentSearchConfigFactory, 'getSearchConfig')
          .withArgs(TopazComponentProvider.UK, LaborUnits.TrimbleLabor, true)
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
    });
  });
});
