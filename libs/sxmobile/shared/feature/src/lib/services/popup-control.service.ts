import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PopupTypes } from '../enums/popup-types.enum';

@Injectable({
  providedIn: 'root',
})
export class PopupControlService {
  showProjectPopup = new BehaviorSubject<boolean>(false);

  switchPopup(value: boolean, popupType: string) {
    switch (popupType) {
      case PopupTypes.Default:
        this.showProjectPopup.next(value);
        break;
    }
  }
}
