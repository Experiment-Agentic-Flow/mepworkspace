import { Component } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-general-page-header',
  templateUrl: './general-page-header.component.html',
  styleUrl: './general-page-header.component.scss',
})
export class GeneralPageHeaderComponent {
  constructor(private popupControlService: PopupControlService) {}

  openPopup() {
    this.popupControlService.switchPopup(true, PopupType.DownloadList);
  }
}
