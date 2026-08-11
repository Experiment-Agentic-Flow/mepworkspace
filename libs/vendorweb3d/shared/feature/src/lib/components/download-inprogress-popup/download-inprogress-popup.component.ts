import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupResponse, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-download-inprogress-popup',
  templateUrl: './download-inprogress-popup.component.html',
  styleUrl: './download-inprogress-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DownloadInProgressPopupComponent implements OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  popupConfig = {
    class: 'route-folder-popup',
    width: '448px',
    height: '170px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
    enableBodyScroll: false,
  };
  description: string;

  constructor(private readonly popupControlService: PopupControlService) {}

  close() {
    this.popupControlService.setPopupResponse(PopupResponse.Cancel);
    this.popupControlService.switchPopup(false, PopupType.DownloadInProgress);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
