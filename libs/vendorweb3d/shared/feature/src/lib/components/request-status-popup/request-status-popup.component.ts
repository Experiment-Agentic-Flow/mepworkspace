import { Component } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { ItemClickEvent } from 'devextreme/ui/tabs';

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

    selectedTabIndex: number = 0;

    tabs = [
      {
        id: 0,
        text: 'All',
        icon: '/assets/images/icons/flag-outline-icon.svg',
      },
      {
        id: 1,
        text: 'Submitted',
        icon: '/assets/images/icons/send-icon.svg',
      },
      {
        id: 2,
        text: 'Under Review',
        icon: '/assets/images/icons/eye-icon.svg',
      },
      {
        id: 3,
        text: 'Completed',
        icon: '/assets/images/icons/check-circle-icon.svg',
      },
      {
        id: 4,
        text: 'Denied',
        icon: '/assets/images/icons/off-circle-icon.svg',
      },
    ];



  constructor(private popupControlService: PopupControlService) {}

  closePopup(): void {
    this.popupControlService.switchPopup(false, PopupType.RequestStatus);
  }

  
    onTabSelect(event: ItemClickEvent): void {

    }
}
