import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxAccordionModule,
  DxButtonComponent,
  DxButtonModule,
  DxListModule,
  DxNumberBoxComponent,
  DxNumberBoxModule,
  DxPopupComponent,
  DxPopupModule,
  DxSwitchModule,
  NestedOptionHost,
} from 'devextreme-angular';
import { ShiftSegmentComponent } from './shift-segment/shift-segment.component';
import { SwitchWithLabelVComponent } from './switch-with-label-v/switch-with-label-v.component';
import { DxoLabelModule } from 'devextreme-angular/ui/nested';
import { RotateSegmentComponent } from './rotate-segment/rotate-segment.component';
import { AboutDialogComponent } from './about-dialog/about-dialog.component';
import { SysQuePopupComponent } from '@hcworkspace/sysque/shared/ui';
import { ElectricalToolbeltComponent } from './tool-belt/electrical-toolbelt.component';
import { AppShellComponent } from './app-shell/app-shell.component';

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

  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [
    ShiftSegmentComponent,
    SwitchWithLabelVComponent,
    ElectricalToolbeltComponent,
    RotateSegmentComponent,
    AboutDialogComponent,
    SysQuePopupComponent,
    AppShellComponent
    
    
  ],
  exports: [
    ShiftSegmentComponent,
    SwitchWithLabelVComponent,
    ElectricalToolbeltComponent,
    RotateSegmentComponent,
    AboutDialogComponent,
    AppShellComponent
    

  ],
})
export class SysqueToolbeltFeatureModule {}
