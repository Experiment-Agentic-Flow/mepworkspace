import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

@Component({
  selector: 'mep-multi-select-dropdown',
  templateUrl: './multi-select-dropdown.component.html',
  styleUrls: ['./multi-select-dropdown.component.scss'],
  standalone: false,
})
export class MultiSelectDropdownComponent {
  @Input() dataSource: { id: string; name: string; selected: boolean }[] = [];
  @Output() modelsSelectionApplied = new EventEmitter<{ id: string; name: string; selected: boolean }[]>();
  dropdownOpen: boolean = false;
  allSelected: boolean = true;
  originalInactiveColumnsList: PropertyInfo[];

  constructor(private translocoService: TranslocoService) {}

  get title(): string {
    const selectedCount = this.dataSource?.filter((m) => m.selected).length;
    if (selectedCount === this.dataSource?.length) {
      return 'All';
    }
    return ` ${selectedCount} `;
  }

  get isAnyModelSelected(): boolean {
    return this.dataSource?.some((model) => model.selected);
  }

  onDropdownClose() {
    this.toggleDropdown();
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  onSelectAllChange(e) {
    this.allSelected = e.target.checked;
    this.dataSource.forEach((field) => {
      field.selected = this.allSelected;
    });
  }

  onChange(quantityField: { id: number; name: string; selected: boolean }, event: any) {
    if (event.target.checked) {
      quantityField.selected = true;
    } else {
      quantityField.selected = false;
    }
    this.allSelected = this.dataSource.every((field) => field.selected);
  }

  onApplyFields() {
    const filteredModels = this.dataSource.filter((field) => field.selected);
    this.modelsSelectionApplied.emit(filteredModels);
    this.toggleDropdown();
  }
}
