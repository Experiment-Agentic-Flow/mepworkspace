
import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from "rxjs/operators";
import { SearchStateService } from "@hcworkspace/sxui/search/feature";


@Injectable({
    providedIn: 'root',
  })
  export class SearchFeatureStateService extends SearchStateService {
    isSearchItemEnabled$: Observable<boolean>;

    constructor(
        private licenseFacade: LicenseFacade,
      ) {
        super();
        this.isSearchItemEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.SX_SearchItemForBoms));
      }
  }