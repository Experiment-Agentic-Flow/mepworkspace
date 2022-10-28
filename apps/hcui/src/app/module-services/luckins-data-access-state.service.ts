import { StateService } from '@hcworkspace/hcui/content-providers/luckins/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { combineLatest, Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { take, map } from 'rxjs/operators';
import { CHSettings, EUSettings } from '@hcworkspace/data-models/estimate-models';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';

@Injectable({ providedIn: 'root' })
export class LuckinsDataAccessStateService extends StateService {
  customerIdentifier$: Observable<string>;
  favoriteIdentifier$: Observable<string>;

  constructor(
    private estimateFacade: EstimatesFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private itemManagerFacade: ItemManagerFacade
  ) {
    super();

    this.customerIdentifier$ = combineLatest([
      this.appSettingsFacade.applicationSettings$,
      this.estimateFacade.selectedEstimate$,
      this.itemManagerFacade.selectedFavorite$,
    ]).pipe(
      take(1),
      map(([companySettings, selectedEstimate, selectedFavorite]) => {
        let customerIdentifier = '';

        // Swiss region historically had a single registered identifier and was subsequently updated to have two language specific identifiers.
        // The additional check for both language specific identifiers will determine if we will treat as single identifier or a language specifc.
        if (
          companySettings.region === 'CH' &&
          Object.keys(companySettings.regionSettings).filter((key) => key === 'DECH' || key === 'FRCH').length == 2
        ) {
          const settings = companySettings.regionSettings as CHSettings;

          let contentLanguage;
          if (selectedEstimate) {
            contentLanguage = selectedEstimate.contentLanguage === 'fr-CH' ? 'FRCH' : 'DECH';
          } else if (selectedFavorite) {
            contentLanguage = selectedFavorite.language === 'fr-CH' ? 'FRCH' : 'DECH';
          } else {
            //Default to German if both selectedEstimate and selectedFavourite are null
            contentLanguage = 'DECH';
          }

          if (settings && contentLanguage && !!settings[contentLanguage].luckinsIdentifier) {
            customerIdentifier = settings[contentLanguage].luckinsIdentifier;
          }
        } else {
          const settings = companySettings.regionSettings as EUSettings;
          if (settings && settings.luckinsIdentifier && settings.luckinsIdentifier.length > 0) {
            customerIdentifier = settings.luckinsIdentifier;
          }
        }
        return `CustomerIdentifier ${customerIdentifier}`;
      })
    );
  }
}
