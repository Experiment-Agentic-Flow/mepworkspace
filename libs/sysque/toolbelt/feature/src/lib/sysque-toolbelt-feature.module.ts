import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxAccordionModule, DxButtonModule, DxListModule, DxNumberBoxModule, DxSwitchModule, NestedOptionHost } from 'devextreme-angular';
import { ShiftSegmentComponent } from './shift-segment/shift-segment.component';
import { SwitchWithLabelVComponent } from './switch-with-label-v/switch-with-label-v.component';
import { DxoLabelModule } from 'devextreme-angular/ui/nested';
import { ElectricalToolbeltComponent } from './tool-belt/electrical-toolbelt.component';
import { RotateSegmentComponent } from './rotate-segment/rotate-segment.component';
import { AboutDialogComponent } from './about-dialog/about-dialog.component';

@NgModule({
  imports: [CommonModule, DxButtonModule, DxoLabelModule, DxSwitchModule, 
    DxListModule, DxAccordionModule, DxNumberBoxModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [ShiftSegmentComponent, SwitchWithLabelVComponent, ElectricalToolbeltComponent, RotateSegmentComponent,AboutDialogComponent],
  exports: [ShiftSegmentComponent, SwitchWithLabelVComponent, ElectricalToolbeltComponent,AboutDialogComponent],
})
export class SysqueToolbeltFeatureModule {}
