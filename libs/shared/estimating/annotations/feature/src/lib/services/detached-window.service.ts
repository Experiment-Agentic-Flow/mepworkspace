import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DetachedWindowService {
  isThisWindowDetached(): boolean {
    return Boolean(window['stateOptions'] && window['stateOptions'].isDetached);
  }

  isPrimaryDrawingWindowDetached(): boolean {
    return Boolean(window['stateOptions'] && window['stateOptions'].isPrimaryDrawingDetached);
  }
}
