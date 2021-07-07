import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/settings/feature';
import { SharedSettingsFacade } from '@hcworkspace/shared/settings/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
@Injectable({
  providedIn: 'root'
})
export class SharedSettingsStateService extends StateService {

  allSymbolPoints$;
  selectedSymbolPoints$
  constructor(
    private sharedSettingsFacade: SharedSettingsFacade,
    private symbolPointsFacade: SymbolPointsFacade
  ) {
    super();
    this.allSymbolPoints$ = this.symbolPointsFacade.allSymbolPoints$;
    this.selectedSymbolPoints$ = this.sharedSettingsFacade.selectedSymbolPoints$;
  }
  public loadAllSymbolPoints(){
    this.symbolPointsFacade.loadSymbolPointIDs();
  }

  public loadSelectedSymbolPoints(){
    this.sharedSettingsFacade.loadSelectedSymbolPoints();
  }

  public updateSelectedSymbolPoints(symbolPointIDs: any[]){
    this.sharedSettingsFacade.saveSelectedSymbolPoints(symbolPointIDs)
  }
}
