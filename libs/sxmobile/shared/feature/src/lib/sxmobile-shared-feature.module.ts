import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import {
  DxButtonModule,
  DxTabsModule,
  DxToastModule,
  DxCheckBoxModule,
  DxDataGridModule,
  DxDropDownButtonModule,
  DxPopupModule,
  DxLoadIndicatorModule,
  DxTextBoxModule,
} from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { CheckboxDropdownComponent } from './components/checkbox-dropdown/checkbox-dropdown.component';
import { CounterButtonComponent } from './components/counter-button/counter-button.component';
import { SwitcherComponent } from './components/switcher/switcher.component';
import { ToggleButtonComponent } from './components/toggle-button/toggle-button.component';

@NgModule({
  imports: [
    CommonModule,
    // FormsModule,
    DxButtonModule,
    FormsModule,
    // DxDataGridModule,
    // DxPopupModule,
    // DxDropDownButtonModule,
    // DxTabsModule,
    // DxToastModule,
    // DxCheckBoxModule,
    // DxLoadIndicatorModule,
    // ReactiveFormsModule,
    // DxTextBoxModule,
  ],
  declarations: [SwitcherComponent, ToggleButtonComponent, CheckboxDropdownComponent, CounterButtonComponent],
  exports: [SwitcherComponent, ToggleButtonComponent, CheckboxDropdownComponent, CounterButtonComponent],
})
export class SxmobileSharedFeatureModule {}
