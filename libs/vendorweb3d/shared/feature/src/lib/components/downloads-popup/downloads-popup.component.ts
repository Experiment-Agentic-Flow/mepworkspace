import { Component } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupActionsConfig, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-downloads-popup',
  templateUrl: './downloads-popup.component.html',
  styleUrl: './downloads-popup.component.scss'
})
export class DownloadsPopupComponent {
  showPopup$: Observable<boolean>;
  popupType: string = PopupType.Downloads;
  buttonConfig: PopupActionsConfig = {
    icon: '/assets/images/icons/icon-trash.svg',
    text: 'Clear List',
  };

  constructor(
    private popupControlService: PopupControlService,
  
  ) {}

  ngOnInit() {
    this.showPopup$ = this.popupControlService.showDownloadsPopup;
  }

  handlePopupHiding() {
    this.popupControlService.switchPopup(false, PopupType.Downloads);
  }


}
