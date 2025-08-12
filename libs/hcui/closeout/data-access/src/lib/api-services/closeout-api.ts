import { Injectable } from '@angular/core';
import { HcuiCloseoutApi } from '@hcworkspace/hcui/closeout/api';
import { CloseoutFacade } from '../+state/closeout.facade';
import { Observable } from 'rxjs';
import { CloseoutState } from '../+state/closeout.reducer';

@Injectable({
  providedIn: 'root',
})
export class CloseoutApi implements HcuiCloseoutApi {
  constructor(private closeoutFacade: CloseoutFacade) {
  }

  closeoutState$: Observable<CloseoutState> = this.closeoutFacade.closeoutState$;
  loadedSub$: Observable<boolean> = this.closeoutFacade.loadedSub$;
  loadedEquipment$: Observable<boolean> = this.closeoutFacade.loadedEquipment$;
  loadedGeneralExpense$: Observable<boolean> = this.closeoutFacade.loadedGeneralExpense$;

  loadSubcontractors(estimateId: string) {
    this.closeoutFacade.loadSubcontractors(estimateId);
  }

  loadEquipment(estimateId: string) {
    this.closeoutFacade.loadEquipment(estimateId);
  }
  
  loadGeneralExpense(estimateId: string) {
    this.closeoutFacade.loadGeneralExpense(estimateId);
  }
  
}
