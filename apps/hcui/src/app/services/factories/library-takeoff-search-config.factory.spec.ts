import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { BuildingDataSearchConfigFactory } from '@hcworkspace/hcui/content-provider/building-data/feature';
import { ItemLibrarySearchConfigFactory as ItemLibrarySearchConfigFactoryOld } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { LibraryTakeoffSearchConfigFactory } from './library-takeoff-search-config.factory';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('LibraryTakeoffSearchConfigFactory ', () => {
  const libraryConfig = { providerKey: 'ItemLibrary' } as any;

  beforeEach(() => {
    const buildingDataSearchConfigFactory = MockService(BuildingDataSearchConfigFactory);
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);
    const estimateFacade = MockService(EstimatesFacade, {
      selectedEstimate$: new BehaviorSubject({ industry: DiscriminatorIndustry.Electrical } as any),
    });
    const itemLibrarySearchConfigFactoryOld = MockService(ItemLibrarySearchConfigFactoryOld, {
      getSearchConfig: () => of(libraryConfig),
    });
    const itemLibrarySearchConfigFactory = MockService(ItemLibrarySearchConfigFactory, {
      getSearchConfig: () => of(libraryConfig),
    });
    const licenseFacade = MockService(LicenseFacade, {
      isUkLicenseFlag$: new BehaviorSubject(false),
      featureDevTopazDiscoveryNAMech$: new BehaviorSubject(false),
      featureItemLibraryNew$: new BehaviorSubject(false),
      featureTopazExtendedAttributes$: new BehaviorSubject(true),
    });

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffSearchConfigFactory,
        { provide: BuildingDataSearchConfigFactory, useFactory: () => buildingDataSearchConfigFactory },
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: ItemLibrarySearchConfigFactoryOld, useFactory: () => itemLibrarySearchConfigFactoryOld },
        { provide: ItemLibrarySearchConfigFactory, useFactory: () => itemLibrarySearchConfigFactory },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should provide Item Library and Topaz UK Electrical configuration when the license is UK, the UK Discovery flag is enabled and the estimate industry is Electrical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig, libraryConfig];

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.ElectricalUK, LaborUnits.TrimbleLabor, true)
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
    licenseFacade.isUkLicenseFlag$ = new BehaviorSubject(true);

    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as any);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.MechanicalUK, LaborUnits.TrimbleLabor, true)
      .and.returnValue(of(componentConfig));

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
    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical, laborUnits: LaborUnits.NECANormal } as Estimate);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.ElectricalNA, LaborUnits.NECANormal, true)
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
    estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical, laborUnits: LaborUnits.MCAALabor } as any);

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevTopazDiscoveryNAMech$ = new BehaviorSubject(true);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.MechanicalNA, LaborUnits.MCAALabor, true)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  it('should provide Item Library and Building Data configuration when the license is NA and the estimate industry is Mechanical and the Item Library New flag is enabled', () => {
    const buildingDataConfig = { provider: 'Building Data' } as any;
    const expectedConfigs = [buildingDataConfig, libraryConfig];

    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical, region: 'US' } as any);

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureItemLibraryNew$ = new BehaviorSubject(true);

    const buildingDataSearchConfigFactory = TestBed.inject(BuildingDataSearchConfigFactory);
    spyOn(buildingDataSearchConfigFactory, 'getSearchConfig').and.returnValue(of(buildingDataConfig));

    const subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });
});
