import { Component } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { files, PopupType, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-download-history-popup',
  templateUrl: './download-history-popup.component.html',
  styleUrl: './download-history-popup.component.scss',
})
export class DownloadHistoryPopupComponent {
  showPopup$: Observable<boolean>;
  popupType: string = PopupType.DownloadHistory;
  files: ProductFile[] = files;
  selectedFiles: ProductFile[] = [];

  constructor(private popupControlService: PopupControlService) {}

  ngOnInit() {
    this.showPopup$ = this.popupControlService.showDownloadHistoryPopup;
  }

  handlePopupHiding() {
    this.popupControlService.switchPopup(false, PopupType.DownloadHistory);
  }

  setSelectedFiles(event: ProductFile[]) {
    this.selectedFiles = event;
  }
}
