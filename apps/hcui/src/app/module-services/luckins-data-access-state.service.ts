import { StateService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { withLatestFrom, take, map } from 'rxjs/operators';
import { CHSettings, EUSettings } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class LuckinsDataAccessStateService extends StateService {
  customerIdentifier$: Observable<string>;

  constructor(private estimateFacade: EstimatesFacade,
              private appSettingsFacade: ApplicationSettingsFacade) {
    super();

    this.customerIdentifier$ = this.appSettingsFacade.companySettings$.pipe(      
        withLatestFrom(this.estimateFacade.selectedEstimates$),
        take(1),
        map(([companySettings, selectedEstimate]) => {
          let customerIdentifier = '';
          
          // Swiss region historically had a single registered identifier and was subsequently updated to have two language specific identifiers.
          // The additional check for both language specific identifiers will determine if we will treat as single identifier or a language specifc.
          if (companySettings.region === 'CH' && Object.keys(companySettings.regionSettings).filter(key => key === 'DECH' || key === 'FRCH').length == 2) {            
            const settings = companySettings.regionSettings as CHSettings;
            const estimateLanguage = selectedEstimate.contentLanguage === 'fr-CH' ? 'FRCH' : 'DECH';
            if (settings && !!settings[estimateLanguage].luckinsIdentifier) {
              customerIdentifier = settings[estimateLanguage].luckinsIdentifier;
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
