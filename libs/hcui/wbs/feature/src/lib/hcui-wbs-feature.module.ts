import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ManageWorkBreakdownsComponent } from './containers/manage-work-breakdowns/manage-work-breakdowns.component';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { DxButtonModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { WbsExtendedSelectionComponent } from './components/wbs-extended-selection/wbs-extended-selection.component';
import { ManageExtendedWbsComponent } from './containers/manage-extended-wbs/manage-extended-wbs.component';
import { ManageExtendedGroupingCellTemplateComponent } from './components/templates/manage-extended-grouping-cell-template/manage-extended-grouping-cell-template.component';

@NgModule({
  imports: [
    CommonModule,
    HcuiSharedUiModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    DxButtonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
  ],
  declarations: [ManageWorkBreakdownsComponent, WbsExtendedSelectionComponent, ManageExtendedWbsComponent, ManageExtendedGroupingCellTemplateComponent],
  exports: [ManageWorkBreakdownsComponent, WbsExtendedSelectionComponent, ManageExtendedWbsComponent, ManageExtendedGroupingCellTemplateComponent],
})
export class HcuiWbsFeatureModule {}
