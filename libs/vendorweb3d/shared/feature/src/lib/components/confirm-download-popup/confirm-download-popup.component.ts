import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { ConfirmDownloadPopupDescription, PopupResponse, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-confirm-download-popup',
  templateUrl: './confirm-download-popup.component.html',
  styleUrl: './confirm-download-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ConfirmDownloadPopupComponent implements OnInit {
  private readonly unsubscribe$ = new Subject<void>();
  popupConfig = {
    class: 'route-folder-popup',
    width: '448px',
    height: '190px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
    enableBodyScroll: false,
  };

  description: string;

  constructor(private readonly popupControlService: PopupControlService) {}

  ngOnInit(): void {
    this.popupControlService.confirmDownloadPopupDescription
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((description) => {
        this.setDescription(description);
      });
  }

  download() {
    this.popupControlService.setPopupResponse(PopupResponse.Download);
    this.popupControlService.switchPopup(false, PopupType.ConfirmDownload);
  }

  close() {
    this.popupControlService.setPopupResponse(PopupResponse.Cancel);
    this.popupControlService.switchPopup(false, PopupType.ConfirmDownload);
  }

  private setDescription(description: ConfirmDownloadPopupDescription): void {
    const { filesCount, selectedFilesCount, fileType } = description;
    this.description = `Only ${filesCount} out of ${selectedFilesCount} selected files have ${fileType} format files.`;
  }
}
