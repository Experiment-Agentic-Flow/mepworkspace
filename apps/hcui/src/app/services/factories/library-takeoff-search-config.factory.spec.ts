import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { BuildingDataSearchConfigFactory } from '@hcworkspace/hcui/content-provider/building-data/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { LuckinsSearchConfigFactory } from '@hcworkspace/hcui/content-provider/luckins/feature';
import { LuckinsComponentProvider } from '@hcworkspace/hcui/content-provider/luckins/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { LibraryTakeoffSearchConfigFactory } from './library-takeoff-search-config.factory';

describe('LibraryTakeoffSearchConfigFactory ', () => {
  const libraryConfig = { providerKey: 'ItemLibrary' } as any;

  beforeEach(() => {
    const buildingDataSearchConfigFactory = MockService(BuildingDataSearchConfigFactory);
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);
    const estimateFacade = MockService(EstimatesFacade, {
      selectedEstimate$: new BehaviorSubject({ industry: DiscriminatorIndustry.Electrical } as any),
    });
    const itemLibrarySearchConfigFactory = MockService(ItemLibrarySearchConfigFactory, {
      getSearchConfig: () => of(libraryConfig),
    });
    const luckinsSearchConfigFactory = MockService(LuckinsSearchConfigFactory);
    const licenseFacade = MockService(LicenseFacade, {
      isUkLicenseFlag$: new BehaviorSubject(false),
      isCHLicenseFlag$: new BehaviorSubject(false),
      featureTopazDiscoveryUK$: new BehaviorSubject(false),
      featureDevTopazDiscoveryNAMech$: new BehaviorSubject(false),
    });

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffSearchConfigFactory,
        { provide: BuildingDataSearchConfigFactory, useFactory: () => buildingDataSearchConfigFactory },
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: ItemLibrarySearchConfigFactory, useFactory: () => itemLibrarySearchConfigFactory },
        { provide: LuckinsSearchConfigFactory, useFactory: () => luckinsSearchConfigFactory },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should provide Item Library and Topaz UK Electrical configuration when the license is UK, the UK Discovery flag is enabled and the estimate industry is Electrical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig, libraryConfig];

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureTopazDiscoveryUK$ = new BehaviorSubject(true);
    licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.ElectricalUK)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Item Library and Topaz UK Mechanical configuration when the license is UK, the UK Discovery flag is enabled and the estimate industry is Mechanical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig, libraryConfig];

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureTopazDiscoveryUK$ = new BehaviorSubject(true);
    licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);

    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as any);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.MechanicalUK)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Item Library and Luckins configuration when the license is UK and the UK Discovery flag is disabled', () => {
    const luckinsConfig = { providerKey: 'Luckins' } as any;
    const expectedConfigs = [luckinsConfig, libraryConfig];

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureTopazDiscoveryUK$ = new BehaviorSubject(false);
    licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);

    const luckinsSearchConfigFactory = TestBed.inject(LuckinsSearchConfigFactory);
    spyOn(luckinsSearchConfigFactory, 'getSearchConfig')
      .withArgs(LuckinsComponentProvider.Luckins)
      .and.returnValue(of(luckinsConfig));

    const subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Item Library and Luckins IGH configuration when the license is CH', () => {
    const luckinsIGHConfig = { providerKey: 'LuckinsIGH' } as any;
    const expectedConfigs = [luckinsIGHConfig, libraryConfig];

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isCHLicenseFlag$ = new BehaviorSubject(true);

    const luckinsSearchConfigFactory = TestBed.inject(LuckinsSearchConfigFactory);
    spyOn(luckinsSearchConfigFactory, 'getSearchConfig')
      .withArgs(LuckinsComponentProvider.LuckinsIGH)
      .and.returnValue(of(luckinsIGHConfig));

    const subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Item Library and Topaz NA Electrical configuration when the license is NA and the estimate industry is Electrical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const libraryConfig = { providerKey: 'ItemLibrary' } as any;
    const expectedConfigs = [componentConfig, libraryConfig];

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.ElectricalNA)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Item Library and Building Data configuration when the license is NA and the estimate industry is Mechanical and the NA Mech Discovery flag is disabled', () => {
    const buildingDataConfig = { provider: 'Building Data' } as any;
    const expectedConfigs = [buildingDataConfig, libraryConfig];

    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as any);

    const buildingDataSearchConfigFactory = TestBed.inject(BuildingDataSearchConfigFactory);
    spyOn(buildingDataSearchConfigFactory, 'getSearchConfig').and.returnValue(of(buildingDataConfig));

    const subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Item Library and Building Data configuration when the license is NA and the estimate industry is Mechanical and the NA Mech Discovery flag is enabled', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig, libraryConfig];

    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as any);

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevTopazDiscoveryNAMech$ = new BehaviorSubject(true);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.MechanicalNA)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });
});
