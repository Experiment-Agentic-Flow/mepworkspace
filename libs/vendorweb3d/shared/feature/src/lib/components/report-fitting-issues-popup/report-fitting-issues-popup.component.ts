import { Component } from '@angular/core';
import { PopupResponse, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '../../services/popup/popup-control.service';

@Component({
  selector: 'mep-report-fitting-issues-popup',
  templateUrl: './report-fitting-issues-popup.component.html',
  styleUrl: './report-fitting-issues-popup.component.scss',
  standalone: false,
})
export class ReportFittingIssuesPopupComponent {
  popupConfig = {
    class: 'route-folder-popup',
    width: '516px',
    height: '475px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
  };

  constructor(private popupControlService: PopupControlService) {}

  close() {
    this.popupControlService.setPopupResponse(PopupResponse.Cancel);
    this.popupControlService.switchPopup(false, PopupType.ReportFittingIssues);
  }
}
