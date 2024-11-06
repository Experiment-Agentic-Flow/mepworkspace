import { Component } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupResponse, PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-file-replacement-popup',
  templateUrl: './file-replacement-popup.component.html',
  styleUrl: './file-replacement-popup.component.scss',
})
export class FileReplacementPopupComponent {
  popupConfig = {
    class: 'route-folder-popup',
    width: '448px',
    height: '190',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
    titleClass: 'route-folder-less-padding',
    contentClass: 'route-folder-less-padding',
  };
  description: ' “File name” already exists. Replacing it will overwrite it’s existing contents.';

  constructor(private popupControlService: PopupControlService) {}

  replace() {
    this.popupControlService.setPopupResponse(PopupResponse.Replace);
    this.popupControlService.switchPopup(false, PopupType.Replace);
  }

  close() {
    this.popupControlService.setPopupResponse(PopupResponse.Cancel);
    this.popupControlService.switchPopup(false, PopupType.Replace);
  }
}
