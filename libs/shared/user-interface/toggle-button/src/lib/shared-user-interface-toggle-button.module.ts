import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { DxSwitchModule } from 'devextreme-angular';
import { ToggleButtonComponent } from './components/toggle-button/toggle-button.component';

@NgModule({
  imports: [CommonModule, DxSwitchModule],
  declarations: [ToggleButtonComponent],
  exports: [ToggleButtonComponent],
})
export class SharedUserInterfaceToggleButtonModule {}
