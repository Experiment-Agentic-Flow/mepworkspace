import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { StateService } from '@hcworkspace/hcui/automatic-fittings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class AutomaticFittingsDataAccessStateService extends StateService {
  featureDevNodeSolver$: Observable<boolean>;
  splitPriceAndLaborUnitEnabled$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.featureDevNodeSolver$ = this.licenseFacade.featureDevNodeSolver$;
    this.splitPriceAndLaborUnitEnabled$ = this.licenseFacade.featureDevPriceLabourUnit$;
  }
}
