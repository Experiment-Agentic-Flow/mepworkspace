import { TestBed } from '@angular/core/testing';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { AssemblySearchAdapterFactory } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { TOPAZ_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { AssembliesHelper, FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AssembliesTakeoffSearchConfigFactory } from './assemblies-takeoff-search-config.factory';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import {
  WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
  WorkbenchAssembliesProvider,
} from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';

describe('AssembliesTakeoffSearchConfigFactory ', () => {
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
  };
  const appSettingsFacadeStub = {
    applicationSettings$: of(<any>{}),
  };
  const assembliesHelperMock = {
    checkIfSelectedRegionAndIndustriesAreSupported() {
      return false;
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssembliesTakeoffSearchConfigFactory,
        { provide: AssemblySearchAdapterFactory, useFactory: () => MockService(AssemblySearchAdapterFactory) },
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        {
          provide: WorkbenchAssembliesSearchConfigFactory,
          useFactory: () => MockService(WorkbenchAssembliesSearchConfigFactory),
        },
        { provide: AssembliesHelper, useFactory: () => MockService(AssembliesHelper, assembliesHelperMock) },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    });
  });

  describe('assembliesContentSearchProvidersConfigs$', () => {
    it('should return both of the assemblies content providers if customer has Workbench access and NA Electrical', () => {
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

      const trimbleLicense = {
        features: [FEA_MEP_CRAFTTABLE],
      } as TrimbleLicense;

      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);

      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      licenseFacade.featureCraftTableAssembly$ = of(true);
      licenseFacade.license$ = of(trimbleLicense);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      spyOn(assembliesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

      const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
      subject.getSearchConfigs();

      let assembliesProviderConfigs;
      subject.assembliesContentSearchProvidersConfigs$.subscribe(
        (providerConfigs) => (assembliesProviderConfigs = providerConfigs)
      );

      expect(assembliesProviderConfigs).toEqual([topazAssembliesSearchConfig, workbenchAssembliesSearchConfig]);
    });

    it('should not return the assemblies content providers if customer has Workbench access and NA Mechanical', () => {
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
      const trimbleLicense = {
        features: [FEA_MEP_CRAFTTABLE],
      } as TrimbleLicense;

      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);

      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      licenseFacade.featureCraftTableAssembly$ = of(true);
      licenseFacade.license$ = of(trimbleLicense);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as Estimate);
      spyOn(assembliesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(false);

      const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
      subject.getSearchConfigs();

      let assembliesProviderConfigs;
      subject.assembliesContentSearchProvidersConfigs$.subscribe(
        (providerConfigs) => (assembliesProviderConfigs = providerConfigs)
      );

      expect(assembliesProviderConfigs).toEqual([topazAssembliesSearchConfig]);
    });

    it('should only return Trimble assemblies content provider if customer does not have access to Workbench and is NA Electrical', () => {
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

      const trimbleLicense = {
        features: ['FEA-MEP-CORE'],
      } as TrimbleLicense;

      const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
      const licenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);

      applicationSettings.applicationSettings$ = of({ region: Discriminator.US } as ApplicationSettings);
      licenseFacade.featureCraftTableAssembly$ = of(false);
      licenseFacade.license$ = of(trimbleLicense);
      estimatesFacade.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);
      spyOn(assembliesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

      const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
      subject.getSearchConfigs();

      let assembliesProviderConfigs;
      subject.assembliesContentSearchProvidersConfigs$.subscribe(
        (providerConfigs) => (assembliesProviderConfigs = providerConfigs)
      );

      expect(assembliesProviderConfigs).toEqual([topazAssembliesSearchConfig]);
    });

    [
      { estimateIndustry: DiscriminatorIndustry.Electrical },
      { estimateIndustry: DiscriminatorIndustry.Mechanical },
    ].forEach((testCase) => {
      it('should return Workbench assemblies content provider with category search enabled if customer have access to Workbench and is UK region', () => {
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
          .withArgs(
            testCase.estimateIndustry === DiscriminatorIndustry.Electrical
              ? WorkbenchAssembliesProvider.Electrical
              : WorkbenchAssembliesProvider.Mechanical,
            true
          )
          .and.returnValue(of(workbenchAssembliesSearchConfig));

        const trimbleLicense = {
          features: [FEA_MEP_CRAFTTABLE],
        } as TrimbleLicense;

        const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
        const licenseFacade = TestBed.inject(LicenseFacade);
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);

        applicationSettings.applicationSettings$ = of({ region: Discriminator.UK } as ApplicationSettings);
        licenseFacade.featureCraftTableAssembly$ = of(true);
        licenseFacade.featureDevWorkbenchDrilldowns$ = of(true);
        licenseFacade.license$ = of(trimbleLicense);
        estimatesFacade.selectedEstimate$ = of({ industry: testCase.estimateIndustry } as Estimate);
        spyOn(assembliesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

        const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
        subject.getSearchConfigs();

        let assembliesProviderConfigs;
        subject.assembliesContentSearchProvidersConfigs$.subscribe(
          (providerConfigs) => (assembliesProviderConfigs = providerConfigs)
        );

        expect(assembliesProviderConfigs).toEqual([topazAssembliesSearchConfig, workbenchAssembliesSearchConfig]);
      });
    });

    [
      { estimateIndustry: DiscriminatorIndustry.Electrical },
      { estimateIndustry: DiscriminatorIndustry.Mechanical },
    ].forEach((testCase) => {
      it('should not return assemblies content provider if customer does not have access to Workbench and is UK region', () => {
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
          .withArgs(
            testCase.estimateIndustry === DiscriminatorIndustry.Electrical
              ? WorkbenchAssembliesProvider.Electrical
              : WorkbenchAssembliesProvider.Mechanical,
            false
          )
          .and.returnValue(of(workbenchAssembliesSearchConfig));

        const trimbleLicense = {
          features: ['FEA-MEP-CORE'],
        } as TrimbleLicense;

        const applicationSettings = TestBed.inject(ApplicationSettingsFacade);
        const licenseFacade = TestBed.inject(LicenseFacade);
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        const assembliesHelper: AssembliesHelper = TestBed.inject(AssembliesHelper);

        applicationSettings.applicationSettings$ = of({ region: Discriminator.UK } as ApplicationSettings);
        licenseFacade.featureCraftTableAssembly$ = of(false);
        licenseFacade.license$ = of(trimbleLicense);
        estimatesFacade.selectedEstimate$ = of({ industry: testCase.estimateIndustry } as Estimate);
        spyOn(assembliesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(true);

        const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
        subject.getSearchConfigs();

        let assembliesProviderConfigs;
        subject.assembliesContentSearchProvidersConfigs$.subscribe(
          (providerConfigs) => (assembliesProviderConfigs = providerConfigs)
        );

        expect(assembliesProviderConfigs).toEqual([topazAssembliesSearchConfig]);
      });
    });
  });
});
