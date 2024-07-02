import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { MappingQuantities } from '../../../../assets/default-data/mapping-quantities';
import { QuantityField } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-add-takeoff-quantity',
  templateUrl: './add-takeoff-quantity.component.html',
  styleUrl: './add-takeoff-quantity.component.scss',
})
export class AddTakeoffQuantityComponent {
  @Output() applyFields = new EventEmitter<QuantityField[]>();
  @Input() selectedQuantityFields: QuantityField[] = [];

  dropdownOpen: boolean = false;
  quantityFields: QuantityField[] = Object.keys(MappingQuantities).map((key) => {
    return { id: key, name: MappingQuantities[key] };
  });
  appliedFields: QuantityField[] = [];
  disabled: boolean = true;

  constructor() {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes.selectedQuantityFields) {
      this.appliedFields = changes.selectedQuantityFields.currentValue;
    }
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  onChange(quantityField: QuantityField, event: any) {
    if (event.target.checked && this.selectedQuantityFields.findIndex((item) => item.id == quantityField.id) === -1) {
      this.selectedQuantityFields = [...this.selectedQuantityFields, quantityField];
    } else if (!event.target.checked) {
      this.selectedQuantityFields = this.selectedQuantityFields.filter((type) => type.id !== quantityField.id);
    }
    this.disabled = this.selectedQuantityFields.length < 1;
  }

  onDropdownClose() {
    this.selectedQuantityFields = [...this.appliedFields];
    this.disabled = this.selectedQuantityFields.length < 1;
    this.toggleDropdown();
    this.closeDropdownEventListener();
  }

  onApplyFields() {
    this.toggleDropdown();
    this.appliedFields = [...this.selectedQuantityFields];
    this.applyFields.emit(this.selectedQuantityFields);
  }

  closeDropdownEventListener() {
    if (this.dropdownOpen) {
      document.addEventListener('click', this.closeDropdownIfClickedOutside.bind(this), true);
    } else {
      document.removeEventListener('click', this.closeDropdownIfClickedOutside.bind(this), true);
    }
  }
  closeDropdownIfClickedOutside(event: MouseEvent): void {
    const dropdownElement = document.getElementById('addTakeoffQuantityContainer');
    if (dropdownElement && !dropdownElement.contains(event.target as Node)) {
      this.dropdownOpen = false;
      document.removeEventListener('click', this.closeDropdownIfClickedOutside.bind(this), true);
    }
  }
}
