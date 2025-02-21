import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { SelectedQuantityFieldMapping } from '@hcworkspace/livecount/models/model';
import { getQuantityFields } from '../../../../services/add-model-dialog.service';

@Component({
  selector: 'mep-add-takeoff-quantity',
  templateUrl: './add-takeoff-quantity.component.html',
  styleUrl: './add-takeoff-quantity.component.scss',
  standalone: false
})
export class AddTakeoffQuantityComponent implements OnChanges {
  @Output() applyFields = new EventEmitter<SelectedQuantityFieldMapping[]>();
  @Input() selectedQuantityFields: SelectedQuantityFieldMapping[] = [];

  dropdownOpen: boolean = false;
  quantityFields: SelectedQuantityFieldMapping[] = getQuantityFields();
  appliedFields: SelectedQuantityFieldMapping[] = [];
  disabled: boolean = true;

  ngOnChanges(changes: SimpleChanges) {
    if (changes.selectedQuantityFields) {
      this.appliedFields = changes.selectedQuantityFields.currentValue;
    }
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  onChange(quantityField: SelectedQuantityFieldMapping, event: any) {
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

  isSelected(field: SelectedQuantityFieldMapping): boolean {
    return this.selectedQuantityFields.some((selectedField) => selectedField.id === field.id);
  }
}
