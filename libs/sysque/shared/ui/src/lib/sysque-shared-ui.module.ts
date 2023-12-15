import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxPopupComponent,
  DxPopupModule,
  DxSelectBoxModule,
  DxTabPanelModule,
  DxTabsModule,
  DxTemplateModule,
  DxTooltipModule, 
  DxScrollViewModule
} from 'devextreme-angular';
import { DxPopupComponent, DxPopupModule, DxSelectBoxModule, DxTabPanelModule, DxTabsModule, DxTemplateModule,DxButtonModule } from 'devextreme-angular';
import { SysQuePopupComponent } from './components/sysque-popup/sysque-popup.component';
import { SysqueSelectBoxComponent } from './components/sysque-select-box/sysque-select-box.component';
import { SysqueCheckBoxContainerComponent } from './components/sysque-check-box-container/sysque-check-box-container.component';
import { FormsModule } from '@angular/forms';
import { CanvasAlertComponent } from '../../../../../../libs/shared/estimating/annotations/feature/src/lib/components/canvas-alert/canvas-alert.component';
import { SysqueAlertComponent } from './components/sysque-alert/sysque-alert.component';
import { SysqueTooltipComponent } from './components/sysque-tooltip/sysque-tooltip.component';
import { SysqueMsgPopupComponent } from './components/sysque-msg-popup/sysque-msg-popup.component';
import { SysqueTabComponent } from './components/sysque-tab/sysque-tab.component';
import { SysqueOptionsLineComponent } from './components/sysque-options-line/sysque-options-line.component';

@NgModule({
  imports: [
    CommonModule, 
    DxPopupModule, 
    DxSelectBoxModule, 
    FormsModule, 
    DxTemplateModule, 
    DxTabPanelModule,
    DxTabsModule,
    DxTooltipModule,
    DxScrollViewModule
  ],
            CommonModule, 
            DxPopupModule, 
            DxSelectBoxModule, 
            FormsModule, 
            CommonModule, 
            DxPopupModule,
            DxTemplateModule, 
            DxTabPanelModule,
            DxTabsModule,
            DxButtonModule
          ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  declarations: [
    SysQuePopupComponent,
    SysqueSelectBoxComponent,
    SysqueCheckBoxContainerComponent,
    CanvasAlertComponent,
    SysqueAlertComponent,
    SysqueTooltipComponent,
    SysqueTabComponent,
    SysqueOptionsLineComponent
  ],
  exports: [
    SysQuePopupComponent,
    DxPopupComponent,
    SysqueSelectBoxComponent,
    SysqueCheckBoxContainerComponent,
    SysqueAlertComponent,
    SysqueTabComponent,
    SysqueTooltipComponent,
    SysqueOptionsLineComponent
    SysqueTabComponent,
    SysqueMsgPopupComponent
  ],
    exports: [SysQuePopupComponent, DxPopupComponent, SysqueSelectBoxComponent, SysqueCheckBoxContainerComponent, SysqueAlertComponent, SysqueTabComponent, SysqueMsgPopupComponent, DxButtonModule],
})
export class SysQueSharedUiModule {}
