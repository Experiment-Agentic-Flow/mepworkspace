import { TestBed } from '@angular/core/testing';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  TOPAZ_ASSEMBLIES_PROVIDER_KEY,
} from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { AssembliesTakeoffSearchConfigFactoryService } from './assemblies-takeoff-search-config-factory.service';
import { TopazAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

describe('AssembliesTakeoffSearchConfigFactoryService ', () => {
  beforeEach(() => {
    const featureScopeName = 'topazAssembliesContentProvider';
    const estimatesApi = {
      selectedEstimate$: of(<any>{}),
    };   
    const appSettingsApiStub = {
      get applicationSettings$() {
        return of({ region: Discriminator.US } as ApplicationSettings);
      },
    };

    const workbenchAssembliesApi = {
      getSearchConfig: () => of(<any>{}),
    };

    const topazAssembliesApi = {
      getSearchConfig: () => of(<any>{}),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        AssembliesTakeoffSearchConfigFactoryService,
        { provide: TopazAssembliesApi, useFactory: () => topazAssembliesApi},        
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: ApplicationSettingsApi, useFactory: () => appSettingsApiStub },
        { provide: WorkbenchAssembliesApi, useFactory: () => workbenchAssembliesApi,
        },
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
    it('should return both of the assemblies content providers if is NA Electrical', () => {
      const topazAssembliesApi = TestBed.inject(TopazAssembliesApi);
      const topazAssembliesSearchConfig = {
        providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      jest.spyOn(topazAssembliesApi, 'getSearchConfig').mockReturnValue(
        of(topazAssembliesSearchConfig)
      );
      const workbenchAssembliesSearchConfig = {
        providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      const workbenchAssembliesApi = TestBed.inject(WorkbenchAssembliesApi);
      jest.spyOn(workbenchAssembliesApi, 'getSearchConfig')
        .mockReturnValue(of(workbenchAssembliesSearchConfig));

      const applicationSettings = TestBed.inject(ApplicationSettingsApi);
      const estimatesApi = TestBed.inject(EstimatesApi);

      jest.spyOn(applicationSettings,'applicationSettings$','get').mockReturnValue(of(<any>{ region: Discriminator.US }));

      estimatesApi.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);

      const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactoryService);
      const emits = [];

      subject.getSearchConfigs().subscribe((providerConfigs) => emits.push(providerConfigs));

      expect(emits[0]).toEqual([topazAssembliesSearchConfig, workbenchAssembliesSearchConfig]);
    });

    it('should not return the trimbles assemblies content providers if is NA Mechanical', () => {
      const topazAssembliesApi = TestBed.inject(TopazAssembliesApi);
      const topazAssembliesSearchConfig = {
        providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      jest.spyOn(topazAssembliesApi, 'getSearchConfig').mockReturnValue(
        of(topazAssembliesSearchConfig)
      );
      const workbenchAssembliesSearchConfig = {
        providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      const workbenchAssembliesApi = TestBed.inject(WorkbenchAssembliesApi);
      jest.spyOn(workbenchAssembliesApi, 'getSearchConfig')
        .mockReturnValue(of(workbenchAssembliesSearchConfig));

      const applicationSettings = TestBed.inject(ApplicationSettingsApi);
      const estimatesApi = TestBed.inject(EstimatesApi);

      jest.spyOn(applicationSettings,'applicationSettings$','get').mockReturnValue(of(<any>{ region: Discriminator.US }));

      estimatesApi.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Mechanical } as Estimate);

      const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactoryService);
      const emits = [];

      subject.getSearchConfigs().subscribe((providerConfigs) => emits.push(providerConfigs));

      expect(emits[0]).toEqual([workbenchAssembliesSearchConfig]);
    });

    [
      { estimateIndustry: DiscriminatorIndustry.Electrical },
      { estimateIndustry: DiscriminatorIndustry.Mechanical },
    ].forEach((testCase) => {
      it('should return both assemblies content providers with category search enabled if is UK region', () => {
        const topazAssembliesApi = TestBed.inject(TopazAssembliesApi);
        const topazAssembliesSearchConfig = {
          providerKey: TOPAZ_ASSEMBLIES_PROVIDER_KEY,
        } as ContentSearchProviderConfig;
        jest.spyOn(topazAssembliesApi, 'getSearchConfig')
          .mockReturnValue(of(topazAssembliesSearchConfig));
        const workbenchAssembliesSearchConfig = {
          providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
        } as ContentSearchProviderConfig;
        const workbenchAssembliesApi = TestBed.inject(WorkbenchAssembliesApi);
        jest.spyOn(workbenchAssembliesApi, 'getSearchConfig')
          .mockReturnValue(of(workbenchAssembliesSearchConfig));

        const applicationSettings = TestBed.inject(ApplicationSettingsApi);
        const estimatesApi = TestBed.inject(EstimatesApi);

        jest.spyOn(applicationSettings,'applicationSettings$','get').mockReturnValue(of(<any>{ region: Discriminator.UK }));
        estimatesApi.selectedEstimate$ = of({ industry: testCase.estimateIndustry } as Estimate);

        const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactoryService);
        const emits = [];

        subject.getSearchConfigs().subscribe((providerConfigs) => emits.push(providerConfigs));

        expect(emits[0]).toEqual([topazAssembliesSearchConfig, workbenchAssembliesSearchConfig]);
      });
    });
  });
});
