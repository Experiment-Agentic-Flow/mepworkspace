import { Injectable } from '@angular/core';
import { SharedSettingsFacade } from '@hcworkspace/shared/settings/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { StateService } from '@hcworkspace/shared/settings/feature';
import { Observable } from 'rxjs/Observable';
import { forkJoin, of } from 'rxjs';
import { combineLatest, map, mergeMap } from 'rxjs/operators';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';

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
    this.selectedSymbolPointIds$ = this.sharedSettingsFacade.selectedSymbolPointIds$;
    this.allSymbolPoints$ = this.getSymbolPoints();
  }

  getSymbolPoints(){
    this.symbolPointsFacade.allSymbolPoints$.subscribe(resp => {
      this.allSymbolPoints = resp;
    })
    this.sharedSettingsFacade.selectedSymbolPointIds$.subscribe(data => {
      this.selectedSymbolPointIDs = data;
      this.allSymbolPoints.forEach(symPoint => {
        symPoint.isChecked = false;
        this.selectedSymbolPointIDs.forEach(ids => {
          if(ids == symPoint.id){
            symPoint.isChecked = true;
          }
        });
      })
    })
    return this.symbolPointsFacade.allSymbolPoints$;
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
