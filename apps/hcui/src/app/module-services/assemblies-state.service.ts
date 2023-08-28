import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { AssembliesContentProviderFactory } from '../services/factories/assemblies-content-provider.factory';
import { FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { environment } from '../../environments/environment';
import { RegionIndustries, RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';

@Injectable({ providedIn: 'root' })
export class AssembliesStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  access3DViewer$: Observable<boolean>;
  accessCraftTableEnabled$: Observable<boolean>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;
  supportedRegionIndustries: RegionIndustries[];
  constructor(
    private contentProviderFactory: AssembliesContentProviderFactory,
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade,
    private regionsIndustriesHelper: RegionsIndustriesHelper
  ) {
    super();

    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.access3DViewer$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.CT_Access3DViewer));
    const license$ = this.licenseFacade.license$;
    this.supportedRegionIndustries = environment.workbenchRegionsIndustries
    this.accessCraftTableEnabled$ = this.licenseFacade.featureFlagData$.pipe(
      withLatestFrom(license$, this.applicationSettingsFacade.applicationSettings$),
      map(([featureFlagData, license, applicationSettings]) => {
        return (
          featureFlagData.TruEst_AccessCraftTable &&
          license.features.indexOf(FEA_MEP_CRAFTTABLE) > -1 &&
          this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            environment.workbenchRegionsIndustries,
            applicationSettings.region,
            applicationSettings.selectedIndustries
          )
        );
      })
    );

    this.isAssembliesTakeoffEnabled$ = this.licenseFacade.featureFlagData$.pipe(
      withLatestFrom(this.applicationSettingsFacade.applicationSettings$),
      map(([featureFlagData, applicationSettings]) => {
        return (
          featureFlagData.TruEst_CraftTableAssemblyTakeoff &&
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
