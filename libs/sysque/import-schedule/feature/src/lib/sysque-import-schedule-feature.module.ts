import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysQueSharedUiModule } from '../../../../shared/ui/src/lib/sysque-shared-ui.module';
import { ImportScheduleComponent } from './components/import-schedule/import-schedule.component';
import { DxButtonModule, DxBoxModule, DxFileUploaderModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { CanvasAlertComponent } from '../../../../../shared/estimating/annotations/feature/src/lib/components/canvas-alert/canvas-alert.component';

@NgModule({
  imports: [CommonModule, DxButtonModule, DxBoxModule, FormsModule, SysQueSharedUiModule, DxFileUploaderModule],
  declarations: [ImportScheduleComponent, CanvasAlertComponent],
  exports: [ImportScheduleComponent],
})
export class SysQueImportScheduleFeatureModule {}
