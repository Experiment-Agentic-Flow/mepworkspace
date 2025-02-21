import { Component, Input } from '@angular/core';
import { DEFAULT_IMAGE, SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-manufacturers-item',
  templateUrl: './manufacturers-item.component.html',
  styleUrls: ['./manufacturers-item.component.scss'],
  standalone: false
})
export class ManufacturersItemComponent {
  @Input() image: string;
  @Input() name: string;
  @Input() redirectLink: string;

  isLogoLoaded = false;

  protected readonly SearchViewModes = SearchViewModes;
  protected readonly DEFAULT_IMAGE = DEFAULT_IMAGE;
}
