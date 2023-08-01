import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';
import { SearchStateService } from "@hcworkspace/sxui/search/feature";
import { ContentSearchProviderConfig } from "@hcworkspace/shared/content/unified-search/feature";
import { SxSearchConfigFactory } from '@hcworkspace/sxui/search/feature';


@Injectable({
    providedIn: 'root',
  })
  export class SearchFeatureStateService extends SearchStateService {
    isSearchItemEnabled$: Observable<boolean>;
    searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
    constructor(
        private licenseFacade: LicenseFacade,
        searchConfigFactory: SxSearchConfigFactory,
      ) {
        super();
        this.isSearchItemEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.SX_SearchItemForBoms));
        this.searchProviderConfigs$ = searchConfigFactory.getSearchConfigs();
    }
  }
