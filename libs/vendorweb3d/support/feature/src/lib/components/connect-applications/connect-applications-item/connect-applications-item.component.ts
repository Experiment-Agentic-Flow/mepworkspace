import { Component, Input } from '@angular/core';
import { ConnectItemTypesEnum } from '@hcworkspace/vendorweb3d/support/model';

@Component({
  selector: 'mep-connect-applications-item',
  templateUrl: './connect-applications-item.component.html',
  styleUrl: './connect-applications-item.component.scss',
})
export class ConnectApplicationsItemComponent {
  protected readonly ConnectItemTypesEnum = ConnectItemTypesEnum;
  @Input() type: ConnectItemTypesEnum;
  @Input() title: string;
  @Input() id: string;
}
