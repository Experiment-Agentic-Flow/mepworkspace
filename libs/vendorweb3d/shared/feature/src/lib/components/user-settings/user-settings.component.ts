import { Component } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrl: './user-settings.component.scss',
})
export class UserSettingsComponent {
  options = [
    {
      ID: '1',
      Name: 'Download History',
    },
  ];
  constructor(private popupControlService: PopupControlService) {}

  sendSelectionMethod() {
    //TODO: the part of another story
    this.openPopup();
  }

  openPopup() {
    this.popupControlService.switchPopup(true, PopupType.DownloadHistory);
  }
}
