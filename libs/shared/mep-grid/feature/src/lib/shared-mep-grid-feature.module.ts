import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DxDataGridModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxToolbarModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { MEPGridOptionsDirective } from './components/mep-grid/configuration/mep-grid-options.directive';
import { ContentHostDirective } from './components/mep-grid/templates/content-host.directive';
import { MEPGridComponent } from './components/mep-grid/mep-grid.component';
import { CommonCellTemplatesComponent } from './components/mep-grid/templates/common/common-cell-templates.component';
import { CommonHeaderCellTemplatesComponent } from './components/mep-grid/templates/common/common-header-cell-templates.component';
import { MEPTemplateDirective } from './components/mep-grid/templates/mep-template.directive';
import { MEPCellNotificationDirective } from './components/mep-grid/templates/mep-cell-notification.directive';
import { MepToolbarComponent } from './components/mep-toolbar/mep-toolbar.component';
import { ToolbarTemplatesComponent } from './components/mep-toolbar/templates/toolbar-templates.component';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@NgModule({
  imports: [
    CommonModule,
    SharedUiModule,
    UiCommonModule,
    UtilsCommonModule,
    DxToolbarModule,
    DxTooltipModule,
    DxDataGridModule,
    DxNumberBoxModule,
    DxPopupModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
  ],
  declarations:[
    MEPGridComponent,
    MEPGridOptionsDirective,
    MEPTemplateDirective,
    CommonHeaderCellTemplatesComponent,
    CommonCellTemplatesComponent,
    ContentHostDirective,
    MEPCellNotificationDirective,
    MepToolbarComponent,
    ToolbarTemplatesComponent,
  ],
  exports:[
    MEPGridComponent,
    MEPTemplateDirective,
    MEPCellNotificationDirective,
    MepToolbarComponent,
  ],
})
export class SharedMepGridFeatureModule {}
