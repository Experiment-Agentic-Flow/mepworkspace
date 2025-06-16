import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { ModelPropertiesFilterType } from '@hcworkspace/livecount/quantity-takeoff/model';

@Component({
  selector: 'mep-multi-select-dropdown',
  templateUrl: './multi-select-dropdown.component.html',
  styleUrls: ['./multi-select-dropdown.component.scss'],
  standalone: false,
})
export class MultiSelectDropdownComponent {
  @Input() dataSource: ModelPropertiesFilterType[] = [];
  @Output() modelsSelectionApplied = new EventEmitter<ModelPropertiesFilterType[]>();
  dropdownOpen: boolean = false;
  allSelected: boolean = true;

  constructor(private translocoService: TranslocoService) {}

  get selectedModelsCount(): string {
    const selectedModelsCount = this.dataSource?.filter((m) => m.selected).length;
    if (selectedModelsCount === this.dataSource?.length) {
      return this.translocoService.translate('quantityTakeoffUi.manageProperty.all');
    }
    return ` ${selectedModelsCount} `;
  }

  get isAnyModelSelected(): boolean {
    return this.dataSource?.some((model) => model.selected);
  }

  onToggleDropdown() {
    this.toggleDropdown();
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  onSelectAllToggled(e) {
    this.allSelected = e.target.checked;
    this.dataSource.forEach((field) => {
      field.selected = this.allSelected;
    });
  }

  onChange(quantityField: ModelPropertiesFilterType, event: any) {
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
