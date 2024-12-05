import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { CheckboxDropdownComponent } from './components/checkbox-dropdown/checkbox-dropdown.component';
import { CounterButtonComponent } from './components/counter-button/counter-button.component';
import { SwitcherComponent } from './components/switcher/switcher.component';
import { ToggleButtonComponent } from './components/toggle-button/toggle-button.component';

@NgModule({
  imports: [CommonModule, DxButtonModule, FormsModule],
  declarations: [CheckboxDropdownComponent, CounterButtonComponent, SwitcherComponent, ToggleButtonComponent],
  exports: [CheckboxDropdownComponent, CounterButtonComponent, SwitcherComponent, ToggleButtonComponent],
})
export class SxmobileSharedFeatureModule {}
