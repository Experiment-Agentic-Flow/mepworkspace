import { Component } from '@angular/core';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { Observable } from 'rxjs';
import { PopupConfig, PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-route-folder-popup',
  templateUrl: './route-folder-popup.component.html',
  styleUrl: './route-folder-popup.component.scss',
})
export class RouteFolderPopupComponent {
  showPopup$: Observable<boolean>;

  popupConfig: PopupConfig = {
    class: 'route-folder-popup',
    width: '448px',
    height: '419px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
    titleClass: 'route-folder-less-padding',
    contentClass: 'route-folder-less-padding',
  };

  constructor(private PopupControlService: PopupControlService) {}

  ngOnInit() {
    this.initPopup();
  }

  private initPopup() {
    this.showPopup$ = this.PopupControlService.showRouteFolderPopup;
  }

  handlePopupHiding() {
    this.PopupControlService.switchPopup(false, PopupType.RouteFolder);
    this.PopupControlService.setData(null);
  }
}
