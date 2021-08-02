import { Injectable } from '@angular/core';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { StateService } from '@hcworkspace/shared/user-settings/feature';
@Injectable({
  providedIn: 'root'
})
export class SharedUserSettingsStateService extends StateService {
  allSymbolPoints$;
  selectedSymbolPointIds$;
  constructor(
    private symbolPointsFacade: SymbolPointsFacade
  ) {
    super();
    this.allSymbolPoints$ = this.symbolPointsFacade.allSymbolPoints$;
    this.selectedSymbolPointIds$ = this.symbolPointsFacade.selectedSymbolPointIds$;
  }
  public loadAllSymbolPoints() {
    this.symbolPointsFacade.loadSymbolPoints();
  }

  public loadSelectedSymbolPointIds() {
    this.symbolPointsFacade.loadSelectedSymbolPointIds();
  }

  public updateSelectedSymbolPointIds(selectedSymbolPointIDs: string[]) {
    this.symbolPointsFacade.saveSelectedSymbolPointIds(selectedSymbolPointIDs);
  }
}
