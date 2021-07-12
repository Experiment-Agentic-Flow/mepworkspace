import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptionsDirective } from './components/mep-grid/configuration/mep-grid-options.directive';
import { ContentHostDirective } from './components/mep-grid/templates/content-host.directive';
import { MEPGridComponent } from './components/mep-grid/mep-grid.component';
import { CommonCellTemplatesComponent } from './components/mep-grid/templates/common/common-cell-templates.component';
import { CommonHeaderCellTemplatesComponent } from './components/mep-grid/templates/common/common-header-cell-templates.component';
import { MEPTemplateDirective } from './components/mep-grid/templates/mep-template.directive';
import { MEPCellNotificationDirective } from './components/mep-grid/templates/mep-cell-notification.directive';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule } from 'devextreme-angular';
import { UtilsCommonModule } from '@hcworkspace/utils-common';

@NgModule({
  imports: [
    CommonModule,
    DxDataGridModule,
    UtilsCommonModule,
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
  ],
  exports:[
    MEPGridComponent,
    MEPTemplateDirective,
    MEPCellNotificationDirective,
  ],
})
export class SharedUserInterfaceMepGridModule {}


// DxToolbarModule,
// DxTooltipModule,
// DxDataGridModule,
// DxNumberBoxModule,
// DxPopupModule,