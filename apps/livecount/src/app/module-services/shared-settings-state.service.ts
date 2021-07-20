import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/settings/feature';
import { SharedSettingsFacade } from '@hcworkspace/shared/settings/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
@Injectable({
  providedIn: 'root'
})
export class SharedSettingsStateService extends StateService {

  allSymbolPoints$;
  selectedSymbolPointIds$
  constructor(
    private sharedSettingsFacade: SharedSettingsFacade,
    private symbolPointsFacade: SymbolPointsFacade
  ) {
    super();
    this.allSymbolPoints$ = this.symbolPointsFacade.allSymbolPoints$;
    this.selectedSymbolPointIds$ = this.sharedSettingsFacade.selectedSymbolPointIds$;
  }
  public loadAllSymbolPoints(){
    this.symbolPointsFacade.loadSymbolPointIDs();
  }

  public loadSelectedSymbolPointIds(){
    this.sharedSettingsFacade.loadSelectedSymbolPointIds();
  }

  public updateSelectedSymbolPointIds(selectedSymbolPointIDs: string[]){
    this.sharedSettingsFacade.saveSelectedSymbolPointIds(selectedSymbolPointIDs)
  }
}
