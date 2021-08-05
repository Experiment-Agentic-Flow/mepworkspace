import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/user-settings/feature';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { map } from 'rxjs/operators';
@Injectable({
  providedIn: 'root'
})
export class SharedSettingsStateService extends StateService {

  allSymbolPoints$;
  selectedSymbolPointIds$
  enableNewScalesFeature$: Observable<boolean>;

  constructor(
    private symbolPointsFacade: SymbolPointsFacade,
    private licenseFacade: LicenseFacade,
  ) {
    super();
    this.allSymbolPoints$ = this.symbolPointsFacade.allSymbolPoints$;
    this.selectedSymbolPointIds$ = this.symbolPointsFacade.selectedSymbolPointIds$;
    this.enableNewScalesFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Scales));
  }
  public loadAllSymbolPoints() {
    this.symbolPointsFacade.loadSymbolPoints();
  }

  public loadSelectedSymbolPointIds() {
    this.symbolPointsFacade.loadSelectedSymbolPointIds();
  }

  public updateSelectedSymbolPointIds(selectedSymbolPointIDs: string[]) {
    this.symbolPointsFacade.saveSelectedSymbolPointIds(selectedSymbolPointIDs)
  }
}
