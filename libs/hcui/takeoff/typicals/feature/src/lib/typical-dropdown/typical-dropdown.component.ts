import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { TypicalsApi } from '@hcworkspace/hcui/takeoff/typicals/api';
import { TypicalsService } from '@hcworkspace/hcui/takeoff/typicals/data-access';
import { DxDropDownButtonComponent, DxDropDownButtonModule } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import { TypicalSelectionBaseComponent } from '../typical-selection-base/typical-selection-base.component';

@Component({
  selector: 'mep-typical-dropdown',
  templateUrl: './typical-dropdown.component.html',
  styleUrl: './typical-dropdown.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, DxDropDownButtonModule, TypicalSelectionBaseComponent],
})
export class TypicalDropdownComponent {
  private readonly typicalsService = inject(TypicalsService);
  private readonly typicalsApiService = inject(TypicalsApi);

  @ViewChild(DxDropDownButtonComponent, { static: false })
  dropDownButton: DxDropDownButtonComponent;

  @Input() disableButton$: Observable<boolean>;
  @Input() itemIdsToAdd: string[] = [];
  @Output() createNewTypical = new EventEmitter<void>();

  existingTypicalItems?: DataSource;

  openTypicalsMenu() {
    this.createNewTypical.emit();
    this.dropDownButton.instance.close();
  }

  onItemClick(e: number) {
    this.typicalsApiService.addItemsToTypical(e.toString(), this.itemIdsToAdd);
    this.dropDownButton.instance.close();
  }

  dropdownButtonClick() {
    this.existingTypicalItems = this.typicalsService.getDataSourceConfiguration(this.existingTypicalItems);
  }
}
