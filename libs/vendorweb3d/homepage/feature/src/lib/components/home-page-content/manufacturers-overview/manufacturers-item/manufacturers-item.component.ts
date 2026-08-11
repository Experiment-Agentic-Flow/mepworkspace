import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { DEFAULT_IMAGE, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-manufacturers-item',
  templateUrl: './manufacturers-item.component.html',
  styleUrls: ['./manufacturers-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManufacturersItemComponent {
  @Input() manufacturer: Manufacturer;
  @Input() redirectLink: string;

  isLogoLoaded = false;

  protected readonly SearchViewModes = SearchViewModes;
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;
}
