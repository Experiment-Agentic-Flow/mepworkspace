import { Component, Input } from '@angular/core';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-manufacturers-item',
  templateUrl: './manufacturers-item.component.html',
  styleUrls: ['./manufacturers-item.component.scss'],
})
export class ManufacturersItemComponent {
  @Input() image: string;
  @Input() name: string;
  @Input() redirectLink: string;
  constructor() {}

  protected readonly SearchViewModes = SearchViewModes;
}
