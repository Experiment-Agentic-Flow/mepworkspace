import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomDialogComponent } from './components/custom-dialog/custom-dialog.component';
import { DialogModule } from '@ngneat/dialog';

@NgModule({
  imports: [CommonModule, DialogModule.forRoot()],
  declarations: [CustomDialogComponent],
  exports: [CustomDialogComponent],
})
export class SharedUserInterfaceMepDialogModule {}
