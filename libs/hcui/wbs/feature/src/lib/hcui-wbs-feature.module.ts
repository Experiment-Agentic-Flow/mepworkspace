import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageWorkBreakdownsComponent } from './containers/manage-work-breakdowns/manage-work-breakdowns.component';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { DxButtonModule, DxDropDownBoxModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { WbsExtendedSelectionComponent } from './components/wbs-extended-selection/wbs-extended-selection.component';
import { ManageExtendedWbsComponent } from './containers/manage-extended-wbs/manage-extended-wbs.component';
import { WbsExtendedGroupingCellTemplateComponent } from './components/templates/wbs-extended-grouping-cell-template/wbs-extended-grouping-cell-template.component';
import { WbsExtendedCellTemplateComponent } from './components/templates/wbs-extended-cell-template/wbs-extended-cell-template.component';
import { ManageExtendedGroupingCellTemplateComponent } from './components/templates/manage-extended-grouping-cell-template/manage-extended-grouping-cell-template.component';
import { HcuiWbsUiModule } from '@hcworkspace/hcui/wbs/ui';
import { WbsAuditTrailExtendedCellTemplateComponent } from './components/templates/wbs-audit-trail-extended-cell-template/wbs-audit-trail-extended-cell-template.component';
import { WbsExtendedEditCellTemplateComponent } from './components/templates/wbs-extended-edit-cell-template/wbs-extended-edit-cell-template.component';
import { ManageExtendedWbsCellTemplateComponent } from './components/templates/manage-extended-wbs-cell-template/manage-extended-wbs-cell-template.component';
import { FormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  imports: [
    CommonModule,
    HcuiSharedUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    DxButtonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    DxDropDownBoxModule,
    HcuiWbsUiModule,
    DxTooltipModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSliderPanelModule
  ],
  declarations: [
    ManageWorkBreakdownsComponent,
    WbsExtendedSelectionComponent,
    ManageExtendedWbsComponent,
    WbsExtendedGroupingCellTemplateComponent,
    WbsExtendedCellTemplateComponent,
    ManageExtendedGroupingCellTemplateComponent,
    WbsAuditTrailExtendedCellTemplateComponent,
    WbsExtendedEditCellTemplateComponent,
    ManageExtendedWbsCellTemplateComponent,
  ],
  exports: [
    ManageWorkBreakdownsComponent,
    WbsExtendedSelectionComponent,
    ManageExtendedWbsComponent,
    WbsExtendedGroupingCellTemplateComponent,
    WbsExtendedCellTemplateComponent,
    ManageExtendedGroupingCellTemplateComponent,
    WbsAuditTrailExtendedCellTemplateComponent,
    WbsExtendedEditCellTemplateComponent,
    ManageExtendedWbsCellTemplateComponent,
  ],
})
export class HcuiWbsFeatureModule {}
