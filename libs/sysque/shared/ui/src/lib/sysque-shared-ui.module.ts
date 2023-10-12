import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxSelectBoxModule} from 'devextreme-angular';
import { SysQuePopupComponent } from './components/sysque-popup/sysque-popup.component';
import { FormsModule } from '@angular/forms';
import { CanvasAlertComponent } from '../../../../../../libs/shared/estimating/annotations/feature/src/lib/components/canvas-alert/canvas-alert.component';

@NgModule({
  imports: [
    CommonModule,
    DxPopupModule,
    DxSelectBoxModule,
    FormsModule,
    CommonModule,
    DxPopupModule
  ],
  declarations: [SysQuePopupComponent, CanvasAlertComponent ],
  exports: [SysQuePopupComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SysQueSharedUiModule {}
