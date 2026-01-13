import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { DxDropDownButtonComponent, DxDropDownButtonModule } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { TypicalSelectionBaseDirective } from '../base/typical-selection-base-directive.component';
import { TypicalSelectionBaseComponent } from '../typical-selection-base/typical-selection-base.component';

@Component({
  selector: 'mep-typical-dropdown',
  templateUrl: './typical-dropdown.component.html',
  styleUrl: './typical-dropdown.component.scss',
  imports: [CommonModule, DxDropDownButtonModule, TypicalSelectionBaseComponent],
})
export class TypicalDropdownComponent extends TypicalSelectionBaseDirective {
  @ViewChild(DxDropDownButtonComponent, { static: false })
  dropDownButton: DxDropDownButtonComponent;

  @Input() disableButton$: Observable<boolean>;

  openTypicalsMenu() {
    this.createNewTypical.emit();
    this.dropDownButton.instance.close();
  }

  onItemClick(e: any) {
    const result = this.handleItemClick(e.itemData);
    this.onTypicalSelected(result.typicalId, result.itemIds);
    this.dropDownButton.instance.close();
  }

  dropdownButtonClick() {
    this.loadTypicals();
  }
}
