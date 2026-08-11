import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { ValueChangedEvent } from 'devextreme/ui/check_box';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';
import { PopupControlService } from '../../../services/popup/popup-control.service';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
@Component({
  selector: 'mep-route-folder-popup-footer',
  templateUrl: './route-folder-popup-footer.component.html',
  styleUrl: './route-folder-popup-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RouteFolderPopupFooterComponent {
  @Input() screenType: string;
  @Output() closePopup = new EventEmitter<void>();

  hideRoutePopup: boolean = false;

  constructor(
    private readonly downloadFilesService: DownloadFilesService,
    private readonly popupControlService: PopupControlService,
    private readonly downloadsFacade: Vendorweb3dDownloadFilesFacade
  ) {}

  close() {
    this.popupControlService.setHideRoutePopup(this.hideRoutePopup);
    this.downloadFilesService.downloadFilesInit.next({
      screenType: this.screenType,
      initDownload: true,
    });
    this.closePopup.emit();
  }

  onValueChanged(event: ValueChangedEvent) {
    this.downloadsFacade.routePopupDoNotShow(event.value);
  }
}
