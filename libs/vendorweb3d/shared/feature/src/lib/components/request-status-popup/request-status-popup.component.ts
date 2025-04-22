import { Component } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-request-status-popup',
  templateUrl: './request-status-popup.component.html',
  styleUrl: './request-status-popup.component.scss',
  standalone: false,
})
export class RequestStatusPopupComponent {
  popupConfig = {
    class: 'popup',
    width: '988px',
    height: '',
    popupPosition: {
      my: 'right top',
      at: 'right top',
      offset: '0 65',
    },
    titleClass: '',
    contentClass: '',
  };
  constructor(private popupControlService: PopupControlService) {}

  closePopup(): void {
    this.popupControlService.switchPopup(false, PopupType.RequestStatus);
  }
}
