import { Component } from '@angular/core';
import { MappingQuantities } from '../../../../assets/default-data/mapping-quantities';

@Component({
  selector: 'mep-add-takeoff-quantity',
  templateUrl: './add-takeoff-quantity.component.html',
  styleUrl: './add-takeoff-quantity.component.scss',
})
export class AddTakeoffQuantityComponent {
  dropdownOpen: boolean = false;
  quantityFields: string[] = Object.keys(MappingQuantities).map((key) => MappingQuantities[key]);
  constructor() {}

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }
}
