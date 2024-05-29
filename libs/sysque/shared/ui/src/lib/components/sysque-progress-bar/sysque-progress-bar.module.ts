import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxProgressBarModule } from 'devextreme-angular';

import { SysqueProgressBarComponent } from './sysque-progress-bar.component';

@NgModule({
  declarations: [
    // SysqueProgressBarComponent
  ],
  imports: [CommonModule, DxProgressBarModule],
  exports: [
    // SysqueProgressBarComponent
  ],
})
export class SysqueProgressBarModule {}
