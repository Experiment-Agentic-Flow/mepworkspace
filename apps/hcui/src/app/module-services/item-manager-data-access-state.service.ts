import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/item-manager/data-access';
import { LuckinsSearchService } from '@hcworkspace/hcui/content-provider/luckins/data-access';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class ItemManagerDataAccessStateService extends StateService {
  region$: Observable<Region>;
  isTopazDiscoveryEnabled$: Observable<boolean>;

  constructor(
    private luckinsService: LuckinsSearchService,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();

    this.region$ = this.applicationSettingsFacade.region$;
    this.isTopazDiscoveryEnabled$ = this.licenseFacade.featureTopazDiscovery$;
  }

  getLuckinsItemDetails(itemId): Observable<any> {
    return this.luckinsService.getItemDetails(itemId);
  }
}
