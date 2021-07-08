import { Injectable } from '@angular/core';
import { SharedSettingsFacade } from '@hcworkspace/shared/settings/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { StateService } from '@hcworkspace/shared/settings/feature';
import { Observable } from 'rxjs/Observable';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SharedSettingsStateService extends StateService {
  allSymbolPoints$;
  selectedSymbolPointIds$;
  allSymbolPoints = [];
  selectedSymbolPointIDs =[];
  constructor(
    private sharedSettingsFacade: SharedSettingsFacade,
    private symbolPointsFacade: SymbolPointsFacade
  ) {
    super();
    this.allSymbolPoints$ =  this.symbolPointsFacade.allSymbolPoints$;
    this.selectedSymbolPointIds$ = this.sharedSettingsFacade.selectedSymbolPointIds$;
  }
  
  public loadAllSymbolPoints(){
    this.symbolPointsFacade.loadSymbolPointIDs();
  }

  public loadSelectedSymbolPointIds(){
    this.sharedSettingsFacade.loadSelectedSymbolPointIds();
  }

  public updateSelectedSymbolPointIds(symbolPointIDs: any[]){
    this.sharedSettingsFacade.saveSelectedSymbolPointIds(symbolPointIDs);
  }
}
