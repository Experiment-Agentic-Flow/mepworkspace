import { Component, Input } from '@angular/core';
import { DEFAULT_IMAGE, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-manufacturer-tile',
  templateUrl: './manufacturer-tile.component.html',
  styleUrl: './manufacturer-tile.component.scss',
  standalone: false
})
export class ManufacturerTileComponent {
  @Input() name: string;
  @Input() logo: string;
  @Input() redirectLink: string;

  isLogoLoaded = false;

  protected readonly SearchViewModes = SearchViewModes;
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;
}
