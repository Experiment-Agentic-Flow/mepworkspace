import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Manufacturer } from '@hcworkspace/vendorweb3d/manufacturers/model';
import { DEFAULT_IMAGE, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-manufacturer-tile',
  templateUrl: './manufacturer-tile.component.html',
  styleUrl: './manufacturer-tile.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManufacturerTileComponent {
  @Input() manufacturer: Manufacturer;
  @Input() redirectLink: string;

  isLogoLoaded = false;

  protected readonly SearchViewModes = SearchViewModes;
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;
}
