import { Component } from '@angular/core';
import { ConnectItemTypesEnum } from '@hcworkspace/vendorweb3d/support/model';

@Component({
  selector: 'mep-connect-applications',
  templateUrl: './connect-applications.component.html',
  styleUrl: './connect-applications.component.scss',
})
export class ConnectApplicationsComponent {
  protected readonly ConnectItemTypesEnum = ConnectItemTypesEnum;
  isExpanded: boolean = false;

  onOpened() {
    this.isExpanded = true;
  }

  onClosed() {
    this.isExpanded = false;
  }
}
