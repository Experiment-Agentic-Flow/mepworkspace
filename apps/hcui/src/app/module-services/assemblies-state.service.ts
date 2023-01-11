import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { RegionsIndustriesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

import { AssembliesContentProviderFactory } from '../services/factories/assemblies-content-provider.factory';

@Injectable({ providedIn: 'root' })
export class AssembliesStateService extends StateService {
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  access3DViewer$: Observable<boolean>;
  regionsIndustriesConfig : RegionsIndustriesConfig;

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
    this.access3DViewer$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.CT_Access3DViewer));
    this.regionsIndustriesConfig = environment.regionsIndustriesConfig;
  }
}
