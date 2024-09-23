import { Component } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { files, PopupActionsConfig, PopupType, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-download-list-popup',
  templateUrl: './download-list-popup.component.html',
  styleUrl: './download-list-popup.component.scss',
})
export class DownloadListPopupComponent {
  showPopup$: Observable<boolean>;
  popupType: string = PopupType.DownloadList;
  files: ProductFile[] = files;
  buttonConfig: PopupActionsConfig = {
    icon: '/assets/images/icons/icon-trash.svg',
    text: 'Clear List',
  };

  constructor(private popupControlService: PopupControlService) {}

  ngOnInit() {
    this.showPopup$ = this.popupControlService.showDownloadListPopup;
  }

  handlePopupHiding() {
    this.popupControlService.switchPopup(false, PopupType.DownloadList);
  }

  deleteFiles(fileId: number) {
    this.files = this.files.filter((item) => item.id !== fileId);
  }
}
