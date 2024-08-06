import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { LibraryTakeoffSearchConfigFactory } from './library-takeoff-search-config.factory';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { signal } from '@angular/core';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('LibraryTakeoffSearchConfigFactory ', () => {
  const libraryConfig = { providerKey: 'ItemLibrary' } as any;

  beforeEach(() => {
    const componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);
    const estimateFacade = MockService(EstimatesFacade, {
      selectedEstimate$: new BehaviorSubject({ industry: DiscriminatorIndustry.Electrical } as any),
    });

    const itemLibrarySearchConfigFactory = MockService(ItemLibrarySearchConfigFactory, {
      getSearchConfig: () => of(libraryConfig),
    });
    const featureFlagsApi = MockService(FeatureFlagsApi, {
      isUkLicenseFlag$: new BehaviorSubject(false),
    });

    const applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region)
    });

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffSearchConfigFactory,
        { provide: ComponentSearchConfigFactory, useFactory: () => componentSearchConfigFactory },
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: ItemLibrarySearchConfigFactory, useFactory: () => itemLibrarySearchConfigFactory },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
      ],
    });
  });

  it('should provide Item Library and Topaz UK Electrical configuration when the license is UK, the UK Discovery flag is enabled and the estimate industry is Electrical', () => {
    const componentConfig = { provider: 'TopazComponent' } as any;
    const expectedConfigs = [componentConfig, libraryConfig];

    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(true);

    const applicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
    spyOn(applicationSettingsApi, 'region').and.returnValue('UK' as Region);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.ElectricalUK, LaborUnits.TrimbleLabor, 'UK' as Region)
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

    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    featureFlagsApi.isUkLicenseFlag$ = new BehaviorSubject(true);

    const applicationSettingsApi = TestBed.inject(ApplicationSettingsApi);
    spyOn(applicationSettingsApi, 'region').and.returnValue('UK' as Region);

    const estimateFacade = TestBed.inject(EstimatesFacade);
    estimateFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as any);

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.MechanicalUK, LaborUnits.TrimbleLabor, 'UK' as Region)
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
      .withArgs(TopazComponentProvider.ElectricalNA, LaborUnits.NECANormal, 'US' as Region)
      .and.returnValue(of(componentConfig));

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

    const componentSearchConfigFactory = TestBed.inject(ComponentSearchConfigFactory);
    spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.MechanicalNA, LaborUnits.MCAALabor, 'US' as Region)
      .and.returnValue(of(componentConfig));

    const subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(2);
    expect(actualConfigs).toEqual(expectedConfigs);
  });
});
