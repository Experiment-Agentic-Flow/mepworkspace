import { Injectable } from '@angular/core';
import { Assembly, Component, ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/favorite-lists/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, combineLatest, forkJoin, of } from 'rxjs';
import { ItemLibrarySearchConfigFactory as ItemLibrarySearchConfigFactoryOld } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { map, switchMap } from 'rxjs/operators';
import {
  AssembliesContentProvider,
  TopazComponentContentProvider,
  ItemLibraryContentProvider as ItemLibraryContentProviderOld,
  WorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { TopazAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/feature';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { environment } from '../../environments/environment';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';

@Injectable({ providedIn: 'root' })
export class FavoriteListsFeatureStateService extends StateService {
  applicationSettings$: Observable<ApplicationSettings>;
  assemblyProviders$: Observable<ContentProvider<Assembly>[]>;
  componentProviders$: Observable<ContentProvider<Component>[]>;
  isUkLicense$: Observable<boolean>;

  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade,
    private itemLibrarySearchConfigFactoryOld: ItemLibrarySearchConfigFactoryOld,
    private itemLibrarySearchConfigFactory: ItemLibrarySearchConfigFactory,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
    private topazAssembliesSearchConfigFactory: TopazAssembliesSearchConfigFactory,
    private workbenchAssembliesSearchConfigFactory: WorkbenchAssembliesSearchConfigFactory,
    private topazComponentContentProvider: TopazComponentContentProvider,
    private itemLibraryProviderOld: ItemLibraryContentProviderOld,
    private itemLibraryProvider: ItemLibraryContentProvider,
    private assembliesContentProvider: AssembliesContentProvider,
    private workbenchAssembliesContentProvider: WorkbenchAssembliesContentProvider
  ) {
    super();
    this.assemblyProviders$ = of([this.assembliesContentProvider, this.workbenchAssembliesContentProvider]);
    this.componentProviders$ = combineLatest([
      this.licenseFacade.featureDevFavouritesNewUX$,
      this.licenseFacade.featureItemLibraryNew$,
    ]).pipe(
      switchMap(([devFavouritesNewUXEnabled, itemLibraryNewEnabled]) =>
        of([
          this.topazComponentContentProvider,
          devFavouritesNewUXEnabled && itemLibraryNewEnabled ? this.itemLibraryProvider : this.itemLibraryProviderOld,
        ])
      )
    );

    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
  }

  getSearchConfigs(): Observable<ContentSearchProviderConfig[]> {
    return combineLatest([
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureHvacIndustry$,
      this.licenseFacade.featureDevFavouritesNewUX$,
      this.licenseFacade.featureItemLibraryNew$,
      this.licenseFacade.license$.pipe(map((license) => license.features.indexOf('FEA-MEP-CRAFTTABLE') > -1)),
      this.applicationSettingsFacade.applicationSettings$,
      this.licenseFacade.featureTopazExtendedAttributes$,
    ]).pipe(
      switchMap(
        ([
          isUKLicense,
          hvacFeatureEnabled,
          devFavouritesNewUXEnabled,
          itemLibraryNewEnabled,
          isWorkbenchAssembliesEnabled,
          settings,
          isTopazExtendedAttributesEnabled,
        ]) => {
          const configs: Observable<ContentSearchProviderConfig>[] = [];
          const industries = hvacFeatureEnabled
            ? settings.selectedIndustries
            : settings.selectedIndustries.filter((industry) => industry !== DiscriminatorIndustry.HVAC);

          if (isUKLicense) {
            configs.push(
              ...[
                this.topazComponentSearchConfigFactory.getSearchConfig(
                  TopazComponentProvider.UK,
                  LaborUnits.TrimbleLabor,
                  isTopazExtendedAttributesEnabled
                ),
                this.topazAssembliesSearchConfigFactory.getSearchConfig(TopazAssembliesProvider.UK),
              ]
            );
          } else {
            configs.push(
              ...[
                this.topazComponentSearchConfigFactory.getSearchConfig(
                  TopazComponentProvider.NA,
                  LaborUnits.TrimbleLabor,
                  isTopazExtendedAttributesEnabled
                ),
                this.topazAssembliesSearchConfigFactory.getSearchConfig(TopazAssembliesProvider.NA),
              ]
            );
          }

          if (isWorkbenchAssembliesEnabled) {
            const region = environment.workbenchRegionsIndustries.find((region) => region.region === settings.region);

            if (region != null) {
              configs.push(this.workbenchAssembliesSearchConfigFactory.getSearchConfig(region.industries));
            }
          }

          if (devFavouritesNewUXEnabled && itemLibraryNewEnabled) {
            configs.push(this.itemLibrarySearchConfigFactory.getSearchConfig(settings.region));
          } else {
            industries.forEach((industry) => {
              configs.push(this.itemLibrarySearchConfigFactoryOld.getSearchConfig(isUKLicense, industry));
            });
          }

          return forkJoin(configs);
        }
      )
    );
  }
}
