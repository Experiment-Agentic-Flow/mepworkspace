import { Injectable } from '@angular/core';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies-new/api';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentListManagerService } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { ContentListItem } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { ContentProviderFactory } from './content-provider-factory/content-provider.factory';
import { Observable, forkJoin, map, of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

@Injectable({ providedIn: 'root' })
/**
 * `CustomAssembliesApiService`
 * Implements the CustomAssembliesApi interface that provides access to projects related operations
 *
 * IMPORTANT: This class is responsible for satisfying the CustomAssembliesApi. It is not intended to be used directly.
 * Consumers should instead inject the CustomAssembliesApi abstract type
 */
export class CustomAssembliesApiService implements CustomAssembliesApi {
  assemblyItemsEnhancements$: Observable<boolean>;
  contentProviders$: Observable<ContentProvider[]>;
  selectedCustomerId$: Observable<string>;
  applicationSettings$: Observable<ApplicationSettings>;
  access3DViewer$: Observable<boolean>;
  accessCraftTableEnabled$: Observable<boolean>;
  isAssembliesTakeoffEnabled$: Observable<boolean>;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private contentListManagerService: ContentListManagerService,
    private contentProviderFactory: ContentProviderFactory,
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade
  ) {
    this.assemblyItemsEnhancements$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.CT_AssemblyItemsEnhancements));
    this.contentProviders$ = this.contentProviderFactory.contentProviders$;
    this.selectedCustomerId$ = this.customerFacade.selectedCustomerId$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.access3DViewer$ = this.licenseFacade.featureFlagData$.pipe(map(() => false));
    this.accessCraftTableEnabled$ = of(true);
    this.isAssembliesTakeoffEnabled$ = of(false);
  }

  getTopazItemsDetails(itemIds: string[]): Observable<DiscoveryItemResponse[]> {
    return this.discoverySearchService.getMultipleItemsDetails(itemIds);
  }

  getContentListItemsDetails(itemIds: string[]): Observable<ContentListItem[]> {
    let requests: Observable<any>[] = [];
    if (itemIds == null || itemIds.length == 0) return of([]);
    itemIds.forEach(itemId => {
      requests.push(this.contentListManagerService.getItem(itemId))
    });

    return forkJoin(requests);
  }
}
