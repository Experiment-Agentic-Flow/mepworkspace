import { Component } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-home-page-header',
  templateUrl: './home-page-header.component.html',
  styleUrl: './home-page-header.component.scss',
})
export class HomePageHeaderComponent {

  constructor(private popupControlService: PopupControlService) {}

  openPopup() {
    this.popupControlService.switchPopup(true, PopupType.DownloadList);
  }
}
