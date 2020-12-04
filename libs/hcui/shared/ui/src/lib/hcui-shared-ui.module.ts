import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CreateCustomItemComponent } from './components/create-custom-item/create-custom-item.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { TranslocoModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { ReactiveFormsModule } from '@angular/forms';
import { MEPGridOptionsDirective } from './components/mep-grid/configuration/mep-grid-options.directive';
import { ContentHostDirective } from './components/mep-grid/templates/content-host.directive';
import { MEPGridComponent } from './components/mep-grid/mep-grid.component';
import { CommonCellTemplatesComponent } from './components/mep-grid/templates/common/common-cell-templates.component';
import { CommonHeaderCellTemplatesComponent } from './components/mep-grid/templates/common/common-header-cell-templates.component';
import { MEPCellTemplateDirective } from './components/mep-grid/templates/mep-cell-template.directive';
import { DxDataGridModule } from 'devextreme-angular';
import { CustomItemDescriptionComponent } from './components/custom-item-description/custom-item-description.component';

@NgModule({
  imports: [CommonModule, UiCommonModule, TranslocoModule, NgSelectModule, ReactiveFormsModule, DxDataGridModule],
  declarations: [
    CreateCustomItemComponent,
    CustomItemDescriptionComponent,
    MEPGridComponent,
    MEPGridOptionsDirective,
    MEPCellTemplateDirective,
    CommonHeaderCellTemplatesComponent,
    CommonCellTemplatesComponent,
    ContentHostDirective
  ],
  exports: [CreateCustomItemComponent, CustomItemDescriptionComponent, MEPGridComponent, MEPCellTemplateDirective]
})
export class HcuiSharedUiModule {}
