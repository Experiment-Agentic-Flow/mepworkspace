import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { PopupControlService } from '../../services/popup/popup-control.service';

@Component({
  selector: 'mep-guest-popup',
  templateUrl: './guest-popup.component.html',
  styleUrl: './guest-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GuestPopupComponent implements OnInit {
  showPopup$: Observable<boolean>;

  popupConfig = {
    class: 'guest-popup',
    width: '516px',
    height: '603px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
    titleClass: 'guest-popup-title-wrapper',
    contentClass: 'guest-popup-content-wrapper',
  };

  constructor(private readonly popupControlService: PopupControlService) {}

  ngOnInit() {
    this.initPopup();
  }

  private initPopup() {
    this.showPopup$ = this.popupControlService.showGuestPopup;
  }

  handlePopupHiding() {
    this.popupControlService.switchPopup(false, PopupType.Guest);
  }
}
