import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, forkJoin } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory
  ) { }

  getSearchConfigs() {
    this.searchProviderConfigs$ = this.licenseFacade.isUkLicenseFlag$.pipe(
      switchMap((isUKLicense) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        if (isUKLicense) {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(
                TopazComponentProvider.UK,
                LaborUnits.TrimbleLabor
              )
            );
        } else {
          configs.push(
            this.topazComponentSearchConfigFactory.getSearchConfig(
              TopazComponentProvider.NA,
              LaborUnits.TrimbleLabor
            )
          );
        }
        return forkJoin(configs);
      })
    );

    return this.searchProviderConfigs$;
  }
}
