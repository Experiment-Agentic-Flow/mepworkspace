import { Injectable } from "@angular/core";
import { StateService } from '@hcworkspace/sxui/manage-contractors/feature';
import { Observable } from "rxjs";
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from "rxjs/operators";
import { FeatureFlagsApi } from "@hcworkspace/shared/feature-flags/api";


@Injectable({
    providedIn: 'root',
  })
  export class ManageContractorsStateService extends StateService {
    isDistributorPortalEnabled$: Observable<boolean>;

    constructor(
      private featureFlagsApi: FeatureFlagsApi
      ) {
        super();
        this.isDistributorPortalEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.SX_DistributorPortal));
      }
  }