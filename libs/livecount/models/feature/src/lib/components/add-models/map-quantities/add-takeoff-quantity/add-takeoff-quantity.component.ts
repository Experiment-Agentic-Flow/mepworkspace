import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { MappingQuantities } from '../../../../assets/default-data/mapping-quantities';
import { QuantityField } from '@hcworkspace/livecount/models/model';
import { getQuantityFields } from '@hcworkspace/livecount/models/data-access';

@Component({
  selector: 'mep-add-takeoff-quantity',
  templateUrl: './add-takeoff-quantity.component.html',
  styleUrl: './add-takeoff-quantity.component.scss',
})
export class AddTakeoffQuantityComponent implements OnInit, OnChanges {
  @Output() applyFields = new EventEmitter<QuantityField[]>();
  @Input() selectedQuantityFields: QuantityField[] = [];

  dropdownOpen: boolean = false;
  quantityFields: QuantityField[] = [];
  appliedFields: QuantityField[] = [];
  disabled: boolean = true;

  constructor() {}

  ngOnInit() {
    this.quantityFields = getQuantityFields();
  }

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

  isSelected(field: QuantityField): boolean {
    return this.selectedQuantityFields.some((selectedField) => selectedField.id === field.id);
  }
}
