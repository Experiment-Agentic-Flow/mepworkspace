import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-item-catalog-number',
  templateUrl: './item-catalog-number.component.html',
  styleUrls: ['./item-catalog-number.component.scss'],
})
export class ItemCatalogNumberComponent {
  @Input() catalogNumber: string = '';

  constructor() {}
}
