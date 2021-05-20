import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { TranslocoModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MEPGridOptionsDirective } from './components/mep-grid/configuration/mep-grid-options.directive';
import { ContentHostDirective } from './components/mep-grid/templates/content-host.directive';
import { MEPGridComponent } from './components/mep-grid/mep-grid.component';
import { CommonCellTemplatesComponent } from './components/mep-grid/templates/common/common-cell-templates.component';
import { CommonHeaderCellTemplatesComponent } from './components/mep-grid/templates/common/common-header-cell-templates.component';
import { MEPTemplateDirective } from './components/mep-grid/templates/mep-template.directive';
import { ItemCatalogDescriptionComponent } from './components/item-catalog-description/item-catalog-description.component';
import { DxAccordionModule, DxDataGridModule, DxNumberBoxModule, DxPopupModule, DxToolbarModule, DxTooltipModule } from 'devextreme-angular';
import { ItemQuantityComponent } from './components/item-quantity/item-quantity.component';
import { ItemDetailsComponent } from './components/item-details/item-details.component';
import { MepEstimateFooterComponent } from './components/mep-estimate-footer/mep-estimate-footer.component';
import { NotificationCardComponent } from './components/messages/notification-card/notification-card.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WorkBreakdownSelectionComponent } from './components/work-breakdown-selection/work-breakdown-selection.component';
import { SliderPanelComponent } from './components/slider-panel/slider-panel.component';
import { ColorSelectorComponent } from './components/color-selector/color-selector.component';
import { A11yModule } from '@angular/cdk/a11y';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { MeasureTypeComponent } from './components/measure-type/measure-type.component';
import { MEPCellNotificationDirective } from './components/mep-grid/templates/mep-cell-notification.directive';
import { ScrollIntoViewDirective } from './directives/scroll-into-view/scroll-into-view.directive';
import { AutoFocusDirective } from './directives/auto-focus/auto-focus.directive';
import { AccordionComponent } from './components/accordion/accordion.component';
import { PriceAndLaborComponent } from './components/price-and-labor/price-and-labor.component';
import { NumericInputModule } from '@ng-dl/numeric-input';
import { PricingLaborComponent } from './components/pricing-labor/pricing-labor.component';
import { MepToolbarComponent } from './components/mep-toolbar/mep-toolbar.component';
import { ToolbarTemplates } from './components/mep-toolbar/templates/toolbar-templates.component';
import { NumberFormatPipe } from './pipes/number-format/number-format.pipe';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    UiCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    NgSelectModule,
    ReactiveFormsModule,
    DxDataGridModule,
    DxNumberBoxModule,
    DxPopupModule,
    DxAccordionModule,
    NgbTooltipModule,
    A11yModule,
    UtilsCommonModule,
    FormsModule,
    SharedUiModule,
    NumericInputModule,
    DxToolbarModule,
    DxTooltipModule
  ],
  declarations: [
    ItemCatalogDescriptionComponent,
    MEPGridComponent,
    MEPGridOptionsDirective,
    MEPTemplateDirective,
    CommonHeaderCellTemplatesComponent,
    CommonCellTemplatesComponent,
    ContentHostDirective,
    ItemQuantityComponent,
    ItemDetailsComponent,
    MepEstimateFooterComponent,
    NotificationCardComponent,
    WorkBreakdownSelectionComponent,
    SliderPanelComponent,
    ColorSelectorComponent,
    MeasureTypeComponent,
    MEPCellNotificationDirective,
    ScrollIntoViewDirective,
    AutoFocusDirective,
    AccordionComponent,
    PriceAndLaborComponent,
    PricingLaborComponent,
    NumberFormatPipe,
    MepToolbarComponent,
    ToolbarTemplates
  ],

  exports: [
    MEPGridComponent,
    MEPTemplateDirective,
    ItemQuantityComponent,
    ItemCatalogDescriptionComponent,
    ItemDetailsComponent,
    MepEstimateFooterComponent,
    NotificationCardComponent,
    WorkBreakdownSelectionComponent,
    SliderPanelComponent,
    ColorSelectorComponent,
    MEPCellNotificationDirective,
    ScrollIntoViewDirective,
    AutoFocusDirective,
    NumberFormatPipe,
    MepToolbarComponent,
    PriceAndLaborComponent,
    PricingLaborComponent,
    AccordionComponent
  ],
  providers: [NumberFormatPipe],
})
export class HcuiSharedUiModule {}
