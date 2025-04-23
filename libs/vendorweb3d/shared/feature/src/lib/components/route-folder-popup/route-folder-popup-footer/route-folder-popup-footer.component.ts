import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ValueChangedEvent } from 'devextreme/ui/check_box';
import { DownloadFilesService } from '../../../services/download-files/download-files.service';
import { PopupControlService } from '../../../services/popup/popup-control.service';
@Component({
  selector: 'mep-route-folder-popup-footer',
  templateUrl: './route-folder-popup-footer.component.html',
  styleUrl: './route-folder-popup-footer.component.scss',
  standalone: false,
})
export class RouteFolderPopupFooterComponent {
  @Input() screenType: string;
  @Output() closePopup = new EventEmitter<void>();

  hideRoutePopup: boolean = false;
  constructor(
    private downloadFilesService: DownloadFilesService,
    private popupControlService: PopupControlService
  ) {}

  onValueChanged(event: ValueChangedEvent) {
    if (event.value) {
      this.hideRoutePopup = event.value;
    }
  }

  close() {
    this.popupControlService.setHideRoutePopup(this.hideRoutePopup);
    this.downloadFilesService.downloadFilesInit.next({
      screenType: this.screenType,
      initDownload: true,
    });
    this.closePopup.emit();
  }
}
