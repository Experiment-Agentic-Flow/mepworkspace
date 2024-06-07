import { Component, EventEmitter, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';
@Component({
  selector: 'mep-map-quantities',
  templateUrl: './map-quantities.component.html',
  styleUrl: './map-quantities.component.scss',
})
export class MapQuantitiesComponent {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<string[]>();
  description: string;
  message: string;
  quantities: string[] = [
    'Area', 'Count', 'Length', 'Height', 'Width', 'Net Volume', 'Gross Volume',
    'Bottom Surface Area', 'Top Surface Area', 'End Surface Area',
    'Reference Side Opening Surface Area', 'Opposite Reference Side Opening Surface Area',
    'Perimeter', 'Edge Perimeter'
  ];
  properties = [
    { name: 'count', label: 'Count', checked: false },
    // ... other properties
  ];
  selectedQuantities: string[] = [];
  dropdownOpen: boolean = false;
  showDropdown:boolean = false;
  dropdownItems = ['Item 1', 'Item 2', 'Item 3']; // Replace with your items

  constructor(private translocoService: TranslocoService) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.mapQuantities.description`);
    this.message = this.translocoService.translate(`${featureScopeName}.newModelList.mapQuantities.warningMessage`);
  }
  cancel() {
    this.close.emit();
  }

  continueToAddToiBuilderProperties() {
    this.continue.emit();
  }
 toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  onQuantityChange(event: any) {
    const value = event.target.value;
    if (event.target.checked) {
      this.selectedQuantities.push(value);
    } else {
      this.selectedQuantities = this.selectedQuantities.filter(q => q !== value);
    }
  }

  xtoggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }
  // applyFields() {
  //   console.log('Selected Quantities:', this.selectedQuantities);
  // }
  
  fill() {
    // Logic to fill the fields
  }

  applyFields() {
    // Logic to apply the fields
  }
}
