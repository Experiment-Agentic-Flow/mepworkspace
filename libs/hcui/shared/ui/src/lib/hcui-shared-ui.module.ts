import { A11yModule } from '@angular/cdk/a11y';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  DxAccordionModule,
  DxDataGridModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxToolbarModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';
import { AccordionComponent } from './components/accordion/accordion.component';
import { ColorSelectorComponent } from './components/color-selector/color-selector.component';
import { ItemCatalogDescriptionComponent } from './components/item-catalog-description/item-catalog-description.component';
import { ItemDetailsComponent } from './components/item-details/item-details.component';
import { ItemQuantityComponent } from './components/item-quantity/item-quantity.component';
import { LengthCountAssemblyComponent } from './components/length-count-assembly/length-count-assembly.component';
import { MeasureTypeComponent } from './components/measure-type/measure-type.component';
import { MepEstimateFooterComponent } from './components/mep-estimate-footer/mep-estimate-footer.component';
import { NotificationCardComponent } from './components/messages/notification-card/notification-card.component';
import { PricingLaborComponent } from './components/pricing-labor/pricing-labor.component';
import { MepEllipsifyDirective } from './directives/ellipsify/ellipsify.directive';
import { ScrollIntoViewDirective } from './directives/scroll-into-view/scroll-into-view.directive';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    SharedLegacyUiCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    NgSelectModule,
    ReactiveFormsModule,
    DxDataGridModule,
    DxNumberBoxModule,
    DxPopupModule,
    DxAccordionModule,
    NgbTooltipModule,
    A11yModule,
    SharedLegacyUtilsCommonModule,
    FormsModule,
    SharedLegacyUiModule,
    DxToolbarModule,
    DxTooltipModule,
    SharedUserInterfaceMepSliderPanelModule,
    NgxTrimDirectiveModule,
  ],
  declarations: [
    ItemCatalogDescriptionComponent,
    ItemQuantityComponent,
    ItemDetailsComponent,
    MepEstimateFooterComponent,
    NotificationCardComponent,
    ColorSelectorComponent,
    MeasureTypeComponent,
    ScrollIntoViewDirective,
    MepEllipsifyDirective,
    AccordionComponent,
    PricingLaborComponent,
    LengthCountAssemblyComponent,
  ],

  exports: [
    ItemQuantityComponent,
    ItemCatalogDescriptionComponent,
    ItemDetailsComponent,
    MepEstimateFooterComponent,
    NotificationCardComponent,
    ColorSelectorComponent,
    ScrollIntoViewDirective,
    MepEllipsifyDirective,
    PricingLaborComponent,
    AccordionComponent,
    LengthCountAssemblyComponent,
  ],

  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class HcuiSharedLegacyUiModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
