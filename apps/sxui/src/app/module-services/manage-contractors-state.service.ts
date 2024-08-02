import { Injectable } from "@angular/core";
import { StateService } from '@hcworkspace/sxui/manage-contractors/feature';
import { Observable } from "rxjs";
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from "rxjs/operators";


@Injectable({
    providedIn: 'root',
  })
  export class ManageContractorsStateService extends StateService {
    isDistributorPortalEnabled$: Observable<boolean>;

    constructor(
        private licenseFacade: LicenseFacade,
      ) {
        super();
        this.isDistributorPortalEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.SX_DistributorPortal));
      }
  }