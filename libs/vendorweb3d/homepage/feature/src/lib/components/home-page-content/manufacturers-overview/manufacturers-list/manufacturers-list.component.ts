import { Component } from '@angular/core';
import {
  manufacturersListData,
  manufacturersTitleText,
  manufacturersTitleIcon,
  manufacturersLinkText,
  manufacturersLinkIcon
} from '@hcworkspace/vendorweb3d/homepage/model';

@Component({
  selector: 'mep-manufacturers-list',
  templateUrl: './manufacturers-list.component.html',
  styleUrls: ['./manufacturers-list.component.scss'],
})
export class ManufacturersListComponent {
  titleText = manufacturersTitleText;
  titleIcon = manufacturersTitleIcon;
  linkText = manufacturersLinkText;
  linkIcon = manufacturersLinkIcon;
  manufacturersList = manufacturersListData
  constructor() {}

}
