import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ItemCatalogDescriptionComponent } from './components/item-catalog-description/item-catalog-description.component';
import {
  DxAccordionModule,
  DxDataGridModule,
  DxNumberBoxModule,
  DxPopupModule,
  DxToolbarModule,
  DxTooltipModule,
} from 'devextreme-angular';
import { ItemQuantityComponent } from './components/item-quantity/item-quantity.component';
import { ItemDetailsComponent } from './components/item-details/item-details.component';
import { MepEstimateFooterComponent } from './components/mep-estimate-footer/mep-estimate-footer.component';
import { NotificationCardComponent } from './components/messages/notification-card/notification-card.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ColorSelectorComponent } from './components/color-selector/color-selector.component';
import { A11yModule } from '@angular/cdk/a11y';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { MeasureTypeComponent } from './components/measure-type/measure-type.component';
import { ScrollIntoViewDirective } from './directives/scroll-into-view/scroll-into-view.directive';
import { SharedUserInterfaceMepAutoSelectModule } from '@hcworkspace/shared/user-interface/mep-auto-select';
import { AccordionComponent } from './components/accordion/accordion.component';
import { PricingLaborComponent } from './components/pricing-labor/pricing-labor.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { NgxTrimDirectiveModule } from 'ngx-trim-directive';
import { LengthCountAssemblyComponent } from './components/length-count-assembly/length-count-assembly.component';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    SharedLegacyUiCommonModule,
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
    SharedLegacyUtilsCommonModule,
    FormsModule,
    SharedLegacyUiModule,
    DxToolbarModule,
    DxTooltipModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedUserInterfaceMepAutoSelectModule,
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
