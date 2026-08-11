import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import {
  manufacturersTitleText,
  manufacturersTitleIcon,
  manufacturersLinkText,
  manufacturersLinkIcon,
} from '@hcworkspace/vendorweb3d/homepage/model';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';

@Component({
  selector: 'mep-manufacturers-list',
  templateUrl: './manufacturers-list.component.html',
  styleUrls: ['./manufacturers-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManufacturersListComponent {
  @Input() manufacturers: Manufacturer[];
  @Input() redirectLink: string;

  titleText = manufacturersTitleText;
  titleIcon = manufacturersTitleIcon;
  linkText = manufacturersLinkText;
  linkIcon = manufacturersLinkIcon;
}
