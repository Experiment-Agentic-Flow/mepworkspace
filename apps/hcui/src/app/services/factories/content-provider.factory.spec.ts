import { TestBed } from '@angular/core/testing';
import {ItemLibraryProviderConfig} from '../../../../../../libs/shared/content-providers/item-library/feature/src/lib/config/item-library-provider.config';
import { ContentProviderFactory } from './content-provider.factory';
import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { of } from 'rxjs';
import {
  TopazUsElectricalProviderConfig,
  TopazCaElectricalProviderConfig
} from '@hcworkspace/shared/content-providers/topaz/feature';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/persist';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { BuildingDataProviderConfig } from '@hcworkspace/shared/content-providers/building-data/feature';

describe('ContentProviderFactory ', () => {
 describe('with Item Manager Feature Flag Enabled', () => {
   let mockItemLibraryProviderConfig;

   beforeEach(() => {
     const licenseFacadeStub = {
       featureItemManager$: of(true)
     };
     const appSettingsFacadeStub = {
       companySettings$: of(<any>{})
     };
     const luckinsProviderConfig = {};
     const luckinsIghProviderConfig = {};
     const buildingDataProviderConfig = {};
     const topazUsEleProviderConfig = {};
     const topazCaEleProviderConfig = {};
     const itemLibraryProviderConfig = {};
     const estimateFacade = {
       selectedEstimates$: of(<any>{})
     };

     TestBed.configureTestingModule({
       providers: [
         ContentProviderFactory,
         { provide: EstimatesFacade, useFactory: () => estimateFacade },
         { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
         { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
         { provide: LuckinsProviderConfig, useFactory: () => luckinsProviderConfig },
         { provide: LuckinsIghProviderConfig, useFactory: () => luckinsIghProviderConfig },
         { provide: BuildingDataProviderConfig, useFactory: () => buildingDataProviderConfig },
         { provide: TopazUsElectricalProviderConfig, useFactory: () => topazUsEleProviderConfig },
         { provide: TopazCaElectricalProviderConfig, useFactory: () => topazCaEleProviderConfig },
         { provide: ItemLibraryProviderConfig, useFactory: () => itemLibraryProviderConfig }
       ]
     });

     mockItemLibraryProviderConfig = TestBed.inject(ItemLibraryProviderConfig) as ItemLibraryProviderConfig;
     mockItemLibraryProviderConfig.providerName = 'Item Library';
   });

   it('should be created', () => {
     const subject = TestBed.inject(ContentProviderFactory);
     expect(subject).toBeTruthy();
   });

   it('should ALWAYS return the Luckins provider and Item Library Provider when the license is UK', () => {
     const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
     licenseFacade.isUkLicenseFlag$ = of(true);
     licenseFacade.isCHLicenseFlag$ = of(false);

     const luckinsProviderConfig = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;
     luckinsProviderConfig.providerName = 'Luckins';

     const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
     estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

     const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

     // Act
     let allProviders;
     subject.contentProviders$.subscribe(providers =>allProviders = providers );

     // Assert
     expect(allProviders).toEqual([luckinsProviderConfig, mockItemLibraryProviderConfig]);

   });

   it('should ALWAYS return the Luckins IGH provider and Item Library Provider when the license is Swiss', () => {
     const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
     licenseFacade.isUkLicenseFlag$ = of(false);
     licenseFacade.isCHLicenseFlag$ = of(true);
     licenseFacade.featureItemManager$ = of(true);

     const luckinsIghProviderConfig = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;
     luckinsIghProviderConfig.providerName = 'LuckinsIgh';

     const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
     estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

     const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

     // Act
     let providers;
     subject.contentProviders$.subscribe(p => (providers = p));

     // Assert
     expect(providers).toEqual([luckinsIghProviderConfig, mockItemLibraryProviderConfig]);
   });

   it('should return the Topaz Electrical (CA) provider and Item Library Provider when the when the license is non-eu and the estimate industry is Electrical', () => {
     const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
     licenseFacade.isUkLicenseFlag$ = of(false);
     licenseFacade.isCHLicenseFlag$ = of(false);
     licenseFacade.featureItemManager$ = of(true);

     const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
     appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.CA });

     const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
     estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

     const topazElecProviderConfig = TestBed.inject(TopazCaElectricalProviderConfig) as TopazCaElectricalProviderConfig;
     topazElecProviderConfig.providerName = 'Topaz Electrical (CA)';

     const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

     // Act
     let provider;
     subject.contentProviders$.subscribe(p => (provider = p));

     // Assert
     expect(provider).toEqual([topazElecProviderConfig, mockItemLibraryProviderConfig]);
   });

   it('should return the Topaz Electrical (US) provider  and Item Library Provider when the when the license is non-eu and the estimate industry is Electrical', () => {
     const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
     licenseFacade.isUkLicenseFlag$ = of(false);
     licenseFacade.isCHLicenseFlag$ = of(false);

     const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
     appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.US });

     const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
     estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

     const topazElecProviderConfig = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;
     topazElecProviderConfig.providerName = 'Topaz Electrical (US)';

     const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

     // Act
     let provider;
     subject.contentProviders$.subscribe(p => (provider = p));

     // Assert
     expect(provider).toEqual([topazElecProviderConfig, mockItemLibraryProviderConfig]);
   });

   it('should return the Building Data provider and Item Library Provider when the license is non-eu and the estimate industry is Mechnical', () => {
     const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
     licenseFacade.isUkLicenseFlag$ = of(false);
     licenseFacade.isCHLicenseFlag$ = of(false);
     licenseFacade.featureItemManager$ = of(true);

     const buildingDataProviderConfig = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;
     buildingDataProviderConfig.providerName = 'Building Data';
     const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

     // Act
     let provider;
     subject.contentProviders$.subscribe(p => (provider = p));

     // Assert
     expect(provider).toEqual([buildingDataProviderConfig, mockItemLibraryProviderConfig]);
   });
 });
 describe('with Item Manager Feature Flag Disabled', () => {

    beforeEach(() => {
      const licenseFacadeStub = {
        featureItemManager$: of(false)
      };
      const appSettingsFacadeStub = {
        companySettings$: of(<any>{})
      };
      const luckinsProviderConfig = {};
      const luckinsIghProviderConfig = {};
      const buildingDataProviderConfig = {};
      const topazUsEleProviderConfig = {};
      const topazCaEleProviderConfig = {};
      const itemLibraryProviderConfig = {};
      const estimateFacade = {
        selectedEstimates$: of(<any>{})
      };

      TestBed.configureTestingModule({
        providers: [
          ContentProviderFactory,
          { provide: EstimatesFacade, useFactory: () => estimateFacade },
          { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
          { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
          { provide: LuckinsProviderConfig, useFactory: () => luckinsProviderConfig },
          { provide: LuckinsIghProviderConfig, useFactory: () => luckinsIghProviderConfig },
          { provide: BuildingDataProviderConfig, useFactory: () => buildingDataProviderConfig },
          { provide: TopazUsElectricalProviderConfig, useFactory: () => topazUsEleProviderConfig },
          { provide: TopazCaElectricalProviderConfig, useFactory: () => topazCaEleProviderConfig },
          { provide: ItemLibraryProviderConfig, useFactory: () => itemLibraryProviderConfig }
        ]
      });
    });

    it('should be created', () => {
      const subject = TestBed.inject(ContentProviderFactory);
      expect(subject).toBeTruthy();
    });

    it('should ALWAYS return the Luckins provider when the license is UK', () => {
      const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const luckinsProviderConfig = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;
      luckinsProviderConfig.providerName = 'Luckins';

      const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
      estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

      // Act
      let allProviders;
      subject.contentProviders$.subscribe(providers =>allProviders = providers );

      // Assert
      expect(allProviders).toEqual([luckinsProviderConfig]);

    });

    it('should ALWAYS return the Luckins IGH provider when the license is Swiss', () => {
      const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const luckinsIghProviderConfig = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;
      luckinsIghProviderConfig.providerName = 'LuckinsIgh';

      const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
      estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

      // Act
      let providers;
      subject.contentProviders$.subscribe(p => (providers = p));

      // Assert
      expect(providers).toEqual([luckinsIghProviderConfig]);
    });

    it('should return the Topaz Electrical (CA) provider when the when the license is non-eu and the estimate industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.CA });

      const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
      estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecProviderConfig = TestBed.inject(TopazCaElectricalProviderConfig) as TopazCaElectricalProviderConfig;
      topazElecProviderConfig.providerName = 'Topaz Electrical (CA)';

      const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

      // Act
      let provider;
      subject.contentProviders$.subscribe(p => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecProviderConfig]);
    });

    it('should return the Topaz Electrical (US) provider when the when the license is non-eu and the estimate industry is Electrical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.US });

      const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
      estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

      const topazElecProviderConfig = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;
      topazElecProviderConfig.providerName = 'Topaz Electrical (US)';

      const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

      // Act
      let provider;
      subject.contentProviders$.subscribe(p => (provider = p));

      // Assert
      expect(provider).toEqual([topazElecProviderConfig]);
    });

    it('should return the building data provider when the license is non-eu and the estimate industry is Mechnical', () => {
      const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const buildingDataProviderConfig = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;
      buildingDataProviderConfig.providerName = 'Building Data';
      const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

      // Act
      let provider;
      subject.contentProviders$.subscribe(p => (provider = p));

      // Assert
      expect(provider).toEqual([buildingDataProviderConfig]);
    });
  });
});
