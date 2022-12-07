import { Injectable } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { AssembliesContentProviderFactory } from '../services/factories/assemblies-content-provider.factory';

@Injectable({ providedIn: 'root' })
export class AssembliesStateService extends StateService {
  isSplitPriceLaborEnabled$: Observable<boolean>;
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  access3DViewer$: Observable<boolean>;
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
    this.isSplitPriceLaborEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_DEV_PriceLabourUnit));
    this.access3DViewer$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.CT_Access3DViewer));
  }
}
