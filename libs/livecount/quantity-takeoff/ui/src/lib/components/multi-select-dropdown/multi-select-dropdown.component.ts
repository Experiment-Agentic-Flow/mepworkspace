import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { ModelPropertiesFilterType, FilterSelectionEvent } from '@hcworkspace/livecount/quantity-takeoff/model';

@Component({
  selector: 'mep-multi-select-dropdown',
  templateUrl: './multi-select-dropdown.component.html',
  styleUrls: ['./multi-select-dropdown.component.scss'],
  standalone: false,
})
export class MultiSelectDropdownComponent {
  @Input() dataSource: ModelPropertiesFilterType[] = [];
  @Input() headerLabel: string = 'models';
  @Output() modelsSelectionApplied = new EventEmitter<FilterSelectionEvent>();
  dropdownOpen: boolean = false;
  allSelected: boolean = true;
  previousSelectedStates: { id: string; selected: boolean }[] = [];

  constructor(private translocoService: TranslocoService) {}

  get selectedModelsCount(): string {
    const selectedModelsCount = this.dataSource?.filter((m) => m.selected).length;
    if (selectedModelsCount === this.dataSource?.length) {
      return this.translocoService.translate('quantityTakeoffUi.filterDropdown.all');
    }
    return ` ${selectedModelsCount} `;
  }

  get isAnyModelSelected(): boolean {
    return this.dataSource?.some((model) => model.selected);
  }

  onToggleDropdown() {
    if (!this.dropdownOpen) {
      // Store id and selected state for each field
      this.previousSelectedStates = this.dataSource.map((field) => ({ id: field.id, selected: field.selected }));
    }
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
    const filteredItems = this.dataSource.filter((field) => field.selected);
    this.modelsSelectionApplied.emit({
      type: this.headerLabel === 'propertySets' ? 'propertySets' : 'models',
      items: filteredItems
    });
    this.toggleDropdown();
  }

  onCancelSelection() {
    this.dataSource.forEach((field) => {
      const prev = this.previousSelectedStates.find((item) => item.id === field.id);
      if (prev) {
        field.selected = prev.selected;
      }
    });
    this.allSelected = this.dataSource.every((field) => field.selected);
    this.toggleDropdown();
  }
}
