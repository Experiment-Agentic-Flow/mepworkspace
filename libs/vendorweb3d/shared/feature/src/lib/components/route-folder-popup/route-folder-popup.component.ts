import { Component, Input } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-route-folder-popup',
  templateUrl: './route-folder-popup.component.html',
  styleUrl: './route-folder-popup.component.scss',
  standalone: false
})
export class RouteFolderPopupComponent {
  @Input() screenType: string;
  @Input() fileType: string;
  @Input() isBasicTreeStucture: boolean;

  popupConfig = {
    class: 'route-folder-popup',
    width: '448px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
    titleClass: 'route-folder-less-padding',
    contentClass: 'route-folder-less-padding',
  };

  constructor(private PopupControlService: PopupControlService) {}

  handlePopupHiding() {
    this.PopupControlService.switchPopup(false, PopupType.RouteFolder);
  }
}
