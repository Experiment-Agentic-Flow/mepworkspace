import { Component, Input } from '@angular/core';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-manufacturer-tile',
  templateUrl: './manufacturer-tile.component.html',
  styleUrl: './manufacturer-tile.component.scss',
})
export class ManufacturerTileComponent {
  @Input() name: string;
  @Input() logo: string;
  @Input() redirectLink: string;
  protected readonly SearchViewModes = SearchViewModes;
}
