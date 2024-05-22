import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies-new/feature';
import { FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { StateService as StateServiceOld } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { RegionIndustries, RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AssembliesContentProviderFactory, AssembliesContentProviderFactoryOld } from '../services/factories/assemblies-content-provider.factory';

@Injectable({ providedIn: 'root' })
export class AssembliesStateServiceOld extends StateServiceOld {
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  access3DViewer$: Observable<boolean>;
  accessCraftTableEnabled$: Observable<boolean>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;
  supportedRegionIndustries: RegionIndustries[];
  constructor(
    private contentProviderFactory: AssembliesContentProviderFactoryOld,
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade,
    private regionsIndustriesHelper: RegionsIndustriesHelper
  ) {
    super();

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.access3DViewer$ = this.licenseFacade.featureFlagData$.pipe(map((data) => false));
    this.supportedRegionIndustries = environment.workbenchRegionsIndustries
    this.accessCraftTableEnabled$ = this.licenseFacade.license$.pipe(
      withLatestFrom(this.applicationSettingsFacade.applicationSettings$),
      map(([license, applicationSettings]) => {
        return (
          license.features.indexOf(FEA_MEP_CRAFTTABLE) > -1 &&
          this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            environment.workbenchRegionsIndustries,
            applicationSettings.region,
            applicationSettings.selectedIndustries
          )
        );
      })
    );

    this.isAssembliesTakeoffEnabled$ = this.applicationSettingsFacade.applicationSettings$.pipe(
      map((applicationSettings) => {
        return (
          this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            environment.workbenchRegionsIndustries,
            applicationSettings.region,
            applicationSettings.selectedIndustries
          )
        );
      })
    );
  }
}

@Injectable({ providedIn: 'root' })
export class AssembliesStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  access3DViewer$: Observable<boolean>;
  assemblyItemsEnhancements$: Observable<boolean>;
  accessCraftTableEnabled$: Observable<boolean>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;
  constructor(
    private contentProviderFactory: AssembliesContentProviderFactory,
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.access3DViewer$ = this.licenseFacade.featureFlagData$.pipe(map((data) => false));
    this.assemblyItemsEnhancements$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.CT_AssemblyItemsEnhancements));
    this.accessCraftTableEnabled$ = of(true);
    this.isAssembliesTakeoffEnabled$ = of(false);
  }
}
