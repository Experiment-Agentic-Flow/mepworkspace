import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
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
import { LibraryTakeoffSearchConfigFactory } from './library-takeoff-search-config.factory';

describe('LibraryTakeoffSearchConfigFactory ', () => {
  const libraryConfig = { providerKey: 'ItemLibrary' } as any;
  const trimbleLibrarySearchConfig = {
    providerKey: 'TopazComponent',
    searchAdapter: {} as TrimbleLibrarySearchAdapter,
  } as TrimbleLibrarySearchConfig;

  let subject: LibraryTakeoffSearchConfigFactory;
  let featureFlagsApi: FeatureFlagsApi;
  let applicationSettingsApi: ApplicationSettingsApi;
  let componentSearchConfigFactory: ComponentSearchConfigFactory;
  let trimbleLibraryComponentSearchConfigFactory: TrimbleLibrarySearchConfigFactory;
  let estimateFacade: EstimatesFacade;

  beforeEach(() => {
    componentSearchConfigFactory = MockService(ComponentSearchConfigFactory);
    estimateFacade = MockService(EstimatesFacade, {
      selectedEstimate$: new BehaviorSubject({ industry: DiscriminatorIndustry.Electrical } as any),
    });

    const itemLibrarySearchConfigFactory = MockService(ItemLibrarySearchConfigFactory, {
      getSearchConfig: () => of(libraryConfig),
    });
    trimbleLibraryComponentSearchConfigFactory = MockService(TrimbleLibrarySearchConfigFactory, {
      getSearchConfig: () => of(trimbleLibrarySearchConfig),
    });
    featureFlagsApi = MockService(FeatureFlagsApi, {
      isUkLicenseFlag$: new BehaviorSubject(false),
      featureTopazUserPricing$: new BehaviorSubject(false),
    });

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region),
    });

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffSearchConfigFactory,
        { provide: ComponentSearchConfigFactory, useValue: componentSearchConfigFactory },
        { provide: EstimatesFacade, useValue: estimateFacade },
        { provide: ItemLibrarySearchConfigFactory, useFactory: () => itemLibrarySearchConfigFactory },
        { provide: TrimbleLibrarySearchConfigFactory, useValue: trimbleLibraryComponentSearchConfigFactory },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
      ],
    });
    subject = TestBed.inject(LibraryTakeoffSearchConfigFactory);
  });

  describe('featureTopazUserPricing ', () => {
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
        featureFlagsApi.featureTopazUserPricing$ = new BehaviorSubject(true);
        spyOn(applicationSettingsApi, 'region').and.returnValue(testCase.region);
        spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
          .withArgs(testCase.topazProvider, testCase.laborUnits, testCase.region)
          .and.returnValue(of(trimbleLibrarySearchConfig));
        estimateFacade.selectedEstimate$ = of({ industry: testCase.industry } as Estimate);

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

        featureFlagsApi.featureTopazUserPricing$ = new BehaviorSubject(true);
        spyOn(applicationSettingsApi, 'region').and.returnValue(testCase.region);
        spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
          .withArgs(testCase.topazProvider, testCase.laborUnits, testCase.region)
          .and.returnValue(of(trimbleLibrarySearchConfig));
        estimateFacade.selectedEstimate$ = of({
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
    estimateFacade.selectedEstimate$ = of({
      industry: DiscriminatorIndustry.Electrical,
      laborUnits: LaborUnits.NECANormal,
    } as Estimate);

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
    estimateFacade.selectedEstimate$ = of({
      industry: DiscriminatorIndustry.Mechanical,
      laborUnits: LaborUnits.MCAALabor,
    } as any);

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
