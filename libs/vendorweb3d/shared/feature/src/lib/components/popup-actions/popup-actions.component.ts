import { Component, Input, Output, EventEmitter } from '@angular/core';
import { PopupActionsConfig, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService, PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { take } from 'rxjs';

@Component({
  selector: 'mep-popup-actions',
  templateUrl: './popup-actions.component.html',
  styleUrl: './popup-actions.component.scss',
})
export class PopupActionsComponent {
  readonly availablePopupTypes = PopupType;
  @Input() buttonConfig: PopupActionsConfig;
  @Input() popupType: string;
  @Output() add: EventEmitter<void> = new EventEmitter<void>();
  @Output() clear: EventEmitter<boolean> = new EventEmitter<boolean>();

  constructor(
    private popupControlService: PopupControlService,
    private downloadFilesService: DownloadFilesService,
    private searchFacade: Vendorweb3dSearchFacade
  ) {}

  action() {
    switch (this.popupType) {
      case PopupType.Product:
        this.add.emit();
        break;
      case PopupType.DownloadList:
        this.clear.emit();
        break;
    }
  }

  handleDownloadFiles() {
    this.searchFacade.getHideRouteFolderPopup$.pipe(take(1)).subscribe((hidePopup) => {
      if (!hidePopup) {
        this.popupControlService.switchPopup(true, PopupType.RouteFolder);
      } else {
        this.downloadFilesService.initDownloadFiles();
      }
    });
  }
}
