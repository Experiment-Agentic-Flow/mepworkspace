import { Injectable } from "@angular/core";
import { combineLatest, Observable } from "rxjs";
import { map } from "rxjs/operators";
import { DiscriminatorIndustry } from "@hcworkspace/data-models/estimate-models";
import { EstimatesFacade } from "@hcworkspace/shared/estimates/data-access";
import { ContentViewType } from "@hcworkspace/hcui/shared/ui";
import { LicenseFacade } from "@hcworkspace/shared/mep-license/data-access";

@Injectable({ providedIn: 'root' })
export class ContentViewTypeService {
  viewType$: Observable<ContentViewType>;

  constructor(licenseFacade: LicenseFacade, estimatesFacade: EstimatesFacade) {
    this.viewType$ = combineLatest([
      licenseFacade.isUkLicenseFlag$,
      licenseFacade.isCHLicenseFlag$,
      estimatesFacade.selectedEstimateIndustry$
    ]).pipe(
      map(([isUkLicense, isCHLicense, estimateIndustry]) => {
        if(isUkLicense) {
          return ContentViewType.UK;
        }
        else if(isCHLicense) {
          return ContentViewType.Swiss;
        }
        else {
          if(estimateIndustry === DiscriminatorIndustry.Electrical) {
            return ContentViewType.NAElectrical
          }
          else {
            return ContentViewType.NAMechanical;
          }
        }
      })
    );
  }
}
