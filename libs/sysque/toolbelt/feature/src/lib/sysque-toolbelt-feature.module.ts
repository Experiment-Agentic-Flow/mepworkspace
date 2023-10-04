import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxAccordionModule,
  DxButtonModule,
  DxListModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxSwitchModule,
  DxTemplateHost,
  DxTemplateModule,
} from 'devextreme-angular';
import { ShiftSegmentComponent } from './shift-segment/shift-segment.component';
import { SwitchWithLabelVComponent } from './switch-with-label-v/switch-with-label-v.component';
import { DxoLabelModule } from 'devextreme-angular/ui/nested';
import { RotateSegmentComponent } from './rotate-segment/rotate-segment.component';
import { AboutDialogComponent } from './about-dialog/about-dialog.component';
import { SysQuePopupComponent } from '../../../../shared/ui/src/lib/components/sysque-popup/sysque-popup.component';
import { SysqueSelectBoxComponent } from '../../../../shared/ui/src/lib/components/sysque-select-box/sysque-select-box.component';
import { ElectricalToolbeltComponent } from './tool-belt/electrical-toolbelt.component';
import { AppShellComponent } from './app-shell/app-shell.component';
import { SelectSystemComponent } from './select-system/select-system.component';
import { SysquePopupAdDirective } from './app-shell/sysque-popup-adDirective';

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
    DxTemplateModule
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
    SysquePopupAdDirective
  ],
  exports: [
    ShiftSegmentComponent,
    SwitchWithLabelVComponent,
    ElectricalToolbeltComponent,
    RotateSegmentComponent,
    AboutDialogComponent,
    AppShellComponent,
    SelectSystemComponent,
    SysquePopupAdDirective

  ],
})
export class SysqueToolbeltFeatureModule {}
