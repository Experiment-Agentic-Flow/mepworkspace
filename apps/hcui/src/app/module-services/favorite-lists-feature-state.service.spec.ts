import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { FavoriteListsFeatureStateService } from './favorite-lists-feature-state.service';
import { MockService } from 'ng-mocks';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
  ItemLibraryContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { Region } from '@hcworkspace/shared/application-settings/model';

describe('FavoriteListsFeatureStateService', () => {
  const libraryConfig = { providerKey: 'ItemLibrary' } as any;

  beforeEach(() => {
    const naElecContentProvider = MockService(DiscoveryNAElectricalContentProvider);
    const naMechContentProvider = MockService(DiscoveryNAMechanicalContentProvider);
    const ukElecContentProvider = MockService(DiscoveryUKElectricalContentProvider);
    const ukMechContentProvider = MockService(DiscoveryUKMechanicalContentProvider);
    const itemLibraryProvider = MockService(ItemLibraryContentProvider);

    const licenseFacade = MockService(LicenseFacade, {
      isUkLicenseFlag$: new BehaviorSubject(false),
      isCHLicenseFlag$: new BehaviorSubject(false),
      featureTopazDiscoveryUK$: new BehaviorSubject(false),
      featureDevTopazDiscoveryNAMech$: new BehaviorSubject(false),
      featureHvacIndustry$: EMPTY,
    });

    const itemLibrarySearchConfigFactory = MockService(ItemLibrarySearchConfigFactory, {
      getSearchConfig: () => of(libraryConfig),
    });

    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);

    const applicationSettingsFacadeStub = MockService(ApplicationSettingsFacade, {
      applicationSettings$: new BehaviorSubject({} as any),
      region$: new BehaviorSubject('CA' as Region),
    });

    TestBed.configureTestingModule({
      providers: [
        FavoriteListsFeatureStateService,
        { provide: DiscoveryNAElectricalContentProvider, useFactory: () => naElecContentProvider },
        { provide: DiscoveryNAMechanicalContentProvider, useFactory: () => naMechContentProvider },
        { provide: DiscoveryUKElectricalContentProvider, useFactory: () => ukElecContentProvider },
        { provide: DiscoveryUKMechanicalContentProvider, useFactory: () => ukMechContentProvider },
        { provide: ItemLibraryContentProvider, useFactory: () => itemLibraryProvider },

        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: ItemLibrarySearchConfigFactory, useFactory: () => itemLibrarySearchConfigFactory },
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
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

  describe('region$', () => {
    it('should provide the region', () => {
      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      const emits = [];
      subject.region$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('CA');
    });
  });

  describe('componentProviders$', () => {
    it('should provide a list of all the available content providers', () => {
      TestBed.inject(FavoriteListsFeatureStateService);
      TestBed.inject(DiscoveryNAElectricalContentProvider);
      const expectedProviders = [
        TestBed.inject(DiscoveryNAElectricalContentProvider),
        TestBed.inject(DiscoveryNAMechanicalContentProvider),
        TestBed.inject(DiscoveryUKElectricalContentProvider),
        TestBed.inject(DiscoveryUKMechanicalContentProvider),
        TestBed.inject(ItemLibraryContentProvider),
      ];

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualProviders;
      subject.componentProviders$.subscribe((providers) => (actualProviders = providers));

      expect(actualProviders).toEqual(expectedProviders);
    });
  });

  describe('getSearchConfigs()', () => {
    it('should provide Item Library and Topaz UK Electrical configuration when the license is UK, the UK Discovery flag is enabled and the industry is Electrical', () => {
      const componentConfig = { provider: 'TopazComponent' } as any;
      const expectedConfigs = [componentConfig, libraryConfig];

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureTopazDiscoveryUK$ = new BehaviorSubject(true);
      licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);

      const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.ElectricalUK)
        .and.returnValue(of(componentConfig));

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs('Electrical').subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(2);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Item Library and Topaz UK Mechanical configuration when the license is UK, the UK Discovery flag is enabled and the industry is Mechanical', () => {
      const componentConfig = { provider: 'TopazComponent' } as any;
      const expectedConfigs = [componentConfig, libraryConfig];

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureTopazDiscoveryUK$ = new BehaviorSubject(true);
      licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);

      const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.MechanicalUK)
        .and.returnValue(of(componentConfig));

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs('Mechanical').subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(2);
      expect(actualConfigs).toEqual(expectedConfigs);
    });

    it('should provide Item Library and Topaz NA Electrical configuration when the license is not UK and the industry is Electrical', () => {
      const componentConfig = { provider: 'TopazComponent' } as any;
      const libraryConfig = { providerKey: 'ItemLibrary' } as any;
      const expectedConfigs = [componentConfig, libraryConfig];

      const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
      spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .withArgs(TopazComponentProvider.ElectricalNA)
        .and.returnValue(of(componentConfig));

      const subject = TestBed.inject(FavoriteListsFeatureStateService);
      let actualConfigs: ContentSearchProviderConfig[];
      subject.getSearchConfigs('Electrical').subscribe((result) => (actualConfigs = result));

      expect(actualConfigs.length).toEqual(2);
      expect(actualConfigs).toEqual(expectedConfigs);
    });
  });

  it('should provide Item Library configuration when the license is not UK and the industry is Mechanical and the NA Mech Discovery flag is disabled', () => {
    const expectedConfigs = [libraryConfig];

    const subject = TestBed.inject(FavoriteListsFeatureStateService);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs('Mechanical').subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(1);
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Item Library and Topaz NA Mechanical configuration when the license is not UK and the industry is Mechanical and the NA Mech Discovery flag is enabled', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig, libraryConfig];

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevTopazDiscoveryNAMech$ = new BehaviorSubject(true);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.MechanicalNA)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(FavoriteListsFeatureStateService);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs('Mechanical').subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  describe('hvacFeatureEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureHvacIndustry$ = of(value);
        const subject = TestBed.inject(FavoriteListsFeatureStateService);
        const emits = [];
        subject.hvacFeatureEnabled$.subscribe((e) => emits.push(e));
        expect(emits[0]).toEqual(value);
      })
    );
  });
});
