import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { DxDropDownButtonComponent, DxDropDownButtonModule } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { BaseTypicalComponent } from '../base/base-typical.component';
import { TypicalListComponent } from '../typical-list/typical-list.component';

@Component({
  selector: 'mep-typical-dropdown',
  templateUrl: './typical-dropdown.component.html',
  styleUrl: './typical-dropdown.component.scss',
  imports: [CommonModule, DxDropDownButtonModule, TypicalListComponent],
})
export class TypicalDropdownComponent extends BaseTypicalComponent {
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
