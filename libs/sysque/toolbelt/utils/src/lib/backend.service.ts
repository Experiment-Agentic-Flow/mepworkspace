import { Injectable } from '@angular/core';
import { dialogMap } from '../../../feature/src/lib/constants/global-constants';
import { Observable, of } from 'rxjs';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

@Injectable({
  providedIn: 'root',
})
export class BackendService {

  popupRoutingValue = '';

  constructor(private messageHandler: DotNetRequestMessageService) { }
  sendPopupRouting(route: string, width: number, height: number) {
    const values = Array.from(dialogMap.values());
    const keys = Array.from(dialogMap.keys());
    if (values.filter(v => v === route).length > 0) {
      const routingKey = keys.find(key => dialogMap.get(key) === route);
      this.popupRoutingValue = `dialog/${routingKey}`;;
      this.messageHandler.sendRequest('OnToolBeltItemClick', [this.popupRoutingValue, width, height]);
      console.log(this.popupRoutingValue);
    }
    return of("OK");
  }

  sendClosePopupAction() {
    this.messageHandler.sendRequest('OnClosePopupAction');
    return of("OK");
  }

  selectionExists(): Observable<boolean> {
    const result = this.messageHandler.sendRequest('SelectionExists');
    return of(result as boolean);
  }

  //#region Apply ID

  changeDialogDimensions(width: number, height: number) {
    this.messageHandler.sendRequest('ChangeDialogDimensions', [width, height]);
    return of("OK");
  }

  validateSelection(): Observable<any> {
    const result = this.messageHandler.sendRequest('ValidateSelection');
    return of(result as any);
  }

  applyButtonClick(id: string): Observable<any>{
    const result = this.messageHandler.sendRequest('OnApplyButtonClick', [id]);
    return of(result as any);
  }

  //#endregion


}