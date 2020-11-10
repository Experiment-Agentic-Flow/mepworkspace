import { StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { LicenseFacade } from '@hcworkspace/persist';
import { map, take } from 'rxjs/operators';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffStateService extends StateService {
  isNAMechanicalGrid$: Observable<boolean>;
  isNAElectricalGrid$: Observable<boolean>;
  isUkGrid$: Observable<boolean>;
  isCHGrid$: Observable<boolean>;
  contentProvider$: Observable<ContentProviderConfig>;

  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
    this.contentProvider$ = this.contentProviderFactory.contentProvider$;
    this.isUkGrid$ = this.licenseFacade.isUkLicenseFlag$;
    this.isCHGrid$ = this.licenseFacade.isCHLicenseFlag$;

    this.isNAMechanicalGrid$ = this.appSettingsFacade.companySettings$.pipe(
      take(1),
      map(
        companySettings =>
          (companySettings.region === Discriminator.US || companySettings.region === Discriminator.CA) &&
          companySettings.industry === DiscriminatorIndustry.Mechanical
      )
    );

    this.isNAElectricalGrid$ = this.appSettingsFacade.companySettings$.pipe(
      take(1),
      map(
        companySettings =>
          (companySettings.region === Discriminator.US || companySettings.region === Discriminator.CA) &&
          companySettings.industry === DiscriminatorIndustry.Electrical
      )
    );
  }
}
