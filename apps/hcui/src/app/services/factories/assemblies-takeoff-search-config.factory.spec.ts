import { TestBed } from '@angular/core/testing';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import {
  TOPAZ_ASSEMBLIES_PROVIDER_KEY,
  TopazAssembliesProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AssembliesTakeoffSearchConfigFactory } from './assemblies-takeoff-search-config.factory';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import {
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
  WorkbenchAssembliesProvider,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';

describe('AssembliesTakeoffSearchConfigFactory ', () => {
  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    const featureScopeName = 'topazAssembliesContentProvider';
    const estimateFacade = {
      selectedEstimate$: of(<any>{}),
    };
    const licenseFacadeStub = {
      featureItemManager$: of(true),
      featureCraftTableAssembly$: of(false),
      featureHvacIndustry$: of(false),
      featureTopazDiscoveryUK$: of(false),
      featureDevTopazDiscoveryNAMech$: of(false),
      featureDevRefactorTakeoff$: of(false),
      featureFlagData$: of({ TruEst_AssembliesDrilldowns: false }),
      license$: of(),
      featureDevWorkbenchDrilldowns$: of(false),
      featureDevUkAssemblies$: of(false),
    };
    const appSettingsFacadeStub = {
      applicationSettings$: of(<any>{}),
    };
    const regionsIndustriesHelperMock = {
      checkIfSelectedRegionAndIndustriesAreSupported() {
        return false;
      },
    };

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.isRootFoldersLoaded$ = of(false);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssembliesTakeoffSearchConfigFactory,
        {
          provide: TopazAssembliesSearchConfigFactory,
          useFactory: () => MockService(TopazAssembliesSearchConfigFactory),
        },
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        {
          provide: WorkbenchAssembliesSearchConfigFactory,
          useFactory: () => MockService(WorkbenchAssembliesSearchConfigFactory),
        },
        {
          provide: RegionsIndustriesHelper,
          useFactory: () => MockService(RegionsIndustriesHelper, regionsIndustriesHelperMock),
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        { provide: AssembliesFacade, useValue: assembliesFacade },
      ],
    });
  });

  describe('assembliesContentSearchProvidersConfigs$', () => {
    it('should return both of the assemblies content providers if customer has root folders loaded and NA Electrical', () => {
      const topazAssembliesContentSearchProvidersConfig = TestBed.inject(TopazAssembliesSearchConfigFactory);
      const topazAssembliesSearchConfig = {
        providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      spyOn(topazAssembliesContentSearchProvidersConfig, 'getSearchConfig').and.returnValue(
        of(topazAssembliesSearchConfig)
      );
      const workbenchAssembliesSearchConfig = {
        providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      const workbenchAssembliesSearchConfigFactory = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(WorkbenchAssembliesProvider.Electrical, true)
        .and.returnValue(of(workbenchAssembliesSearchConfig));

      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      licenseFacade.featureCraftTableAssembly$ = of(true);
      licenseFacade.featureDevWorkbenchDrilldowns$ = of(true);
      assembliesFacade.isRootFoldersLoaded$ = of(true);

      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

      const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
      const emits = [];

      subject.getSearchConfigs().subscribe((providerConfigs) => emits.push(providerConfigs));

      expect(emits[0]).toEqual([topazAssembliesSearchConfig, workbenchAssembliesSearchConfig]);
    });

    it('should not return the trimbles assemblies content providers if customer has root folders loaded and NA Mechanical', () => {
      const topazAssembliesContentSearchProvidersConfig = TestBed.inject(TopazAssembliesSearchConfigFactory);
      const topazAssembliesSearchConfig = {
        providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      spyOn(topazAssembliesContentSearchProvidersConfig, 'getSearchConfig').and.returnValue(
        of(topazAssembliesSearchConfig)
      );
      const workbenchAssembliesSearchConfig = {
        providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      const workbenchAssembliesSearchConfigFactory = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(WorkbenchAssembliesProvider.Electrical, false)
        .and.returnValue(of(workbenchAssembliesSearchConfig));

      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      licenseFacade.featureCraftTableAssembly$ = of(true);
      assembliesFacade.isRootFoldersLoaded$ = of(true);

      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as Estimate);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(false);

      const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
      const emits = [];

      subject.getSearchConfigs().subscribe((providerConfigs) => emits.push(providerConfigs));

      expect(emits[0]).toEqual(undefined);
    });

    it('should return Trimble assemblies content provider if customer does not have root folders loaded and is NA Electrical', () => {
      const topazAssembliesContentSearchProvidersConfig = TestBed.inject(TopazAssembliesSearchConfigFactory);
      const topazAssembliesSearchConfig = {
        providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      spyOn(topazAssembliesContentSearchProvidersConfig, 'getSearchConfig')
        .withArgs(TopazAssembliesProvider.ElectricalNA)
        .and.returnValue(of(topazAssembliesSearchConfig));
      const workbenchAssembliesSearchConfig = {
        providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      const workbenchAssembliesSearchConfigFactory = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(WorkbenchAssembliesProvider.Electrical, false)
        .and.returnValue(of(workbenchAssembliesSearchConfig));

      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      licenseFacade.featureCraftTableAssembly$ = of(false);
      assembliesFacade.isRootFoldersLoaded$ = of(false);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

      const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
      let assembliesProviderConfigs;
      subject.getSearchConfigs().subscribe(
        (providerConfigs) => (assembliesProviderConfigs = providerConfigs),
        () => {}
      );

      expect(assembliesProviderConfigs).toEqual([topazAssembliesSearchConfig]);
    });

    [
      { estimateIndustry: DiscriminatorIndustry.Electrical },
      { estimateIndustry: DiscriminatorIndustry.Mechanical },
    ].forEach((testCase) => {
      it('should return both assemblies content providers with category search enabled if customer has root folders loaded and is UK region', () => {
        const topazAssembliesContentSearchProvidersConfig = TestBed.inject(TopazAssembliesSearchConfigFactory);
        const topazAssembliesSearchConfig = {
          providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
        } as ContentSearchProviderConfig;
        spyOn(topazAssembliesContentSearchProvidersConfig, 'getSearchConfig')
          .withArgs(
            testCase.estimateIndustry === DiscriminatorIndustry.Electrical
              ? TopazAssembliesProvider.ElectricalUK
              : TopazAssembliesProvider.MechanicalUK
          )
          .and.returnValue(of(topazAssembliesSearchConfig));
        const workbenchAssembliesSearchConfig = {
          providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
        } as ContentSearchProviderConfig;
        const workbenchAssembliesSearchConfigFactory = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
        spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig')
          .withArgs(
            testCase.estimateIndustry === DiscriminatorIndustry.Electrical
              ? WorkbenchAssembliesProvider.Electrical
              : WorkbenchAssembliesProvider.Mechanical,
            true
          )
          .and.returnValue(of(workbenchAssembliesSearchConfig));

        const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
        const licenseFacade = TestBed.inject(LicenseFacade);
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

        applicationSettings.applicationSettings$ = of({ region: Discriminator.UK } as ApplicationSettings);
        licenseFacade.featureCraftTableAssembly$ = of(true);
        licenseFacade.featureDevWorkbenchDrilldowns$ = of(true);
        licenseFacade.featureDevUkAssemblies$ = of(true);
        assembliesFacade.isRootFoldersLoaded$ = of(true);
        estimatesFacade.selectedEstimate$ = of({ industry: testCase.estimateIndustry } as Estimate);
        spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

        const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
        const emits = [];

        subject.getSearchConfigs().subscribe((providerConfigs) => emits.push(providerConfigs));

        expect(emits[0]).toEqual([topazAssembliesSearchConfig, workbenchAssembliesSearchConfig]);
      });
    });

    it('should return assemblies content provider if customer does not have root folders loaded and is UK Electrical', () => {
      const topazAssembliesContentSearchProvidersConfig = TestBed.inject(TopazAssembliesSearchConfigFactory);
      const topazAssembliesSearchConfig = {
        providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      spyOn(topazAssembliesContentSearchProvidersConfig, 'getSearchConfig').withArgs(TopazAssembliesProvider.ElectricalUK).and.returnValue(
        of(topazAssembliesSearchConfig)
      );
      const workbenchAssembliesSearchConfig = {
        providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      const workbenchAssembliesSearchConfigFactory = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
      spyOn(workbenchAssembliesSearchConfigFactory, 'getSearchConfig')
        .withArgs(WorkbenchAssembliesProvider.Electrical, false)
        .and.returnValue(of(workbenchAssembliesSearchConfig));

      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

      applicationSettings.applicationSettings$ = of({ region: Discriminator.UK } as ApplicationSettings);
      licenseFacade.featureCraftTableAssembly$ = of(false);
      licenseFacade.featureDevUkAssemblies$ = of(true);
      assembliesFacade.isRootFoldersLoaded$ = of(false);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

      const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
      let assembliesProviderConfigs;
      subject.getSearchConfigs().subscribe((providerConfigs) => (assembliesProviderConfigs = providerConfigs));

      expect(assembliesProviderConfigs).toEqual([topazAssembliesSearchConfig]);
    });
  });
});
