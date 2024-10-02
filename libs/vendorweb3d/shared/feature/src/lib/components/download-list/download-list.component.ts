import { Component } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupActionsConfig, PopupType, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-download-list',
  templateUrl: './download-list.component.html',
  styleUrl: './download-list.component.scss',
})
export class DownloadListComponent {
  private unsubscribe = new Subject<void>();
  showPopup$: Observable<boolean>;
  popupType: string = PopupType.Downloads;
  files: ProductFile[];
  buttonConfig: PopupActionsConfig = {
    icon: '/assets/images/icons/icon-trash.svg',
    text: 'Clear List',
  };

  constructor(
    private popupControlService: PopupControlService,
    private searchFacade: Vendorweb3dSearchFacade
  ) {}

  ngOnInit() {
 
    this.searchFacade.downloadsList$.pipe(takeUntil(this.unsubscribe)).subscribe((files) => {
      this.files = files;
    });
  }

  handlePopupHiding() {
    this.popupControlService.switchPopup(false, PopupType.Downloads);
  }

  deleteFiles(fileId: number) {
    this.searchFacade.removeDownload(fileId);
  }

  clearDownloadsList() {
    this.searchFacade.clearDownloadsList();
  }
}
