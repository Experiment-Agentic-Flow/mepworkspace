import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxProgressBarModule } from 'devextreme-angular';
import { MepProgressDialogComponent } from './components/mep-progress-dialog.component';

@NgModule({
  imports: [CommonModule, DxProgressBarModule],
  declarations: [MepProgressDialogComponent],
  exports: [MepProgressDialogComponent],
})
export class SharedUserInterfaceMepProgressDialogModule {}
