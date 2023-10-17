import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxAccordionModule,
  DxButtonModule,
  DxFileUploaderModule,
  DxListModule,
  DxMenuModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxSelectBoxModule,
  DxSwitchModule,
  DxTemplateHost,
  DxTemplateModule,
} from 'devextreme-angular';
import { ShiftSegmentComponent } from './shift-segment/shift-segment.component';
import { SwitchWithLabelVComponent } from './switch-with-label-v/switch-with-label-v.component';
import { DxoLabelModule } from 'devextreme-angular/ui/nested';
import { RotateSegmentComponent } from './rotate-segment/rotate-segment.component';
import { SysQuePopupComponent } from '../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { SysqueSelectBoxComponent } from '../../../../shared/ui/src/lib/components/sysque-select-box/sysque-select-box.component';
import { ElectricalToolbeltComponent } from './tool-belt/electrical-toolbelt.component';
import { AppShellComponent } from './app-shell/app-shell.component';
import { SelectSystemComponent } from './select-system/select-system.component';
import { SysquePopupAdDirective } from './app-shell/sysque-popup-adDirective';
import { SysqueSystemOptionsComponent } from './sysque-system-options/sysque-system-options.component';
import { RemoveSystemComponent } from './remove-system/remove-system.component';
import { FormsModule } from '@angular/forms';
import { AboutDialogComponent } from './components/workspace/about-dialog/about-dialog.component';
import { ImportScheduleComponent } from './components/tools/import-schedule/import-schedule.component';

@NgModule({
  imports: [
    CommonModule,
    DxButtonModule,
    DxoLabelModule,
    DxSwitchModule,
    DxListModule,
    DxAccordionModule,
    DxNumberBoxModule,
    DxPopupModule,
    DxTemplateModule,
    FormsModule,
    DxSelectBoxModule,
    DxFileUploaderModule,
    DxMenuModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [
    ShiftSegmentComponent,
    SwitchWithLabelVComponent,
    ElectricalToolbeltComponent,
    RotateSegmentComponent,
    AboutDialogComponent,
    SysQuePopupComponent,
    AppShellComponent,
    SelectSystemComponent,
    SysqueSelectBoxComponent,
    SysquePopupAdDirective,
    ImportScheduleComponent,
    SysqueSystemOptionsComponent,
    RemoveSystemComponent
  ],
  exports: [
    ShiftSegmentComponent,
    SwitchWithLabelVComponent,
    ElectricalToolbeltComponent,
    RotateSegmentComponent,
    AboutDialogComponent,
    AppShellComponent,
    SelectSystemComponent,
    SysquePopupAdDirective,
    ImportScheduleComponent,
    SysqueSystemOptionsComponent,
    RemoveSystemComponent
  ],
})
export class SysqueToolbeltFeatureModule {}
