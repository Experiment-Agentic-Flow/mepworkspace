import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImportScheduleComponent } from './components/import-schedule/import-schedule.component';
import { DxButtonModule, DxBoxModule, DxFileUploaderModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { SysQueSharedUiModule } from '@hcworkspace/sysque/shared/ui';
import { CanvasAlertComponent } from '@hcworkspace/shared/estimating/annotations/feature';
import { ImportScheduleInfo } from './models/import-schedule-model';

@NgModule({
  imports: [CommonModule, DxButtonModule, DxBoxModule, FormsModule, SysQueSharedUiModule, DxFileUploaderModule],
  declarations: [ImportScheduleComponent, CanvasAlertComponent],
  exports: [ImportScheduleComponent, ImportScheduleInfo],
})
export class SysQueImportScheduleFeatureModule {}
