import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { Observable } from 'rxjs';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-disclaimer-popup',
  templateUrl: './disclaimer-popup.component.html',
  styleUrl: './disclaimer-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DisclaimerPopupComponent implements OnInit {
  showPopup$: Observable<boolean>;

  popupConfig = {
    class: 'disclaimer-popup',
    width: '714px',
    height: '760px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
  };

  constructor(private readonly popupControlService: PopupControlService) {}

  ngOnInit() {
    this.initPopup();
  }

  handlePopupHiding() {
    this.popupControlService.switchPopup(false, PopupType.Disclaimer);
    this.popupControlService.setData(null);
  }

  private initPopup() {
    this.showPopup$ = this.popupControlService.showDisclaimerPopup;
  }
}
