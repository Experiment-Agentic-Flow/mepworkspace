import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { SummaryComponent } from './containers/summary.component';
import { SummaryNewComponent } from './containers/summary-new.component';
import { PricedItemsComponent } from './components/priced-items/priced-items.component';
import { SummaryNavigationComponent } from './components/summary-navigation/summary-navigation.component';
import {
  DxDataGridModule,
  DxCheckBoxModule,
  DxPopupModule,
  DxButtonModule,
  DxTooltipModule,
  DxValidatorModule,
  DxValidationGroupModule,
  DxNumberBoxModule,
  DxDropDownBoxModule,
  DxListModule,
  DxLookupModule,
  DxToolbarModule,
} from 'devextreme-angular';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SummaryResolverService } from './services/summary-resolver.service';
import { ApplyDiscountComponent } from './components/apply-discount/apply-discount.component';
import { PricedItemsOrderService } from './services/priced-items-order.service';
import { MissingInformationWarningBoxComponent } from './components/priced-items/missing-information-warning-box/missing-information-warning-box.component';
import { GroupingComponent } from './components/priced-items/grouping/grouping.component';
import { FormsModule } from '@angular/forms';
import { PriceUpdateInformationBoxComponent } from './components/priced-items/price-update-information-box/price-update-information-box.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { UniqueQuoteNameValidatorDirective } from './components/send-quote/unique-quote-name.directive';
import { SendQuoteComponent } from './components/send-quote/send-quote.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { SharedContactsUiModule } from '@hcworkspace/shared/contacts/ui';

import { UiCommonModule } from '@hcworkspace/ui-common';
import { ShareModule } from '@hcworkspace/share';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { SummaryGridComponent } from './components/summary-grid/summary-grid.component';
import { SummaryDiscountMultiplierCellTemplateComponent } from './components/summary-grid/templates/summary-discount-multiplier-cell-template.component';
import { SummaryPricePerUnitCellTemplateComponent } from './components/summary-grid/templates/summary-price-per-unit-cell-template.component';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { SummaryToolbarComponent } from './components/summary-toolbar/summary-toolbar.component';
import { SummaryNotificationsComponent } from './components/summary-notifications/summary-notifications.component';
import { NotificationService } from './services/notification.service';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';
import { SummaryHeaderComponent } from './components/summary-header/summary-header.component';
import { BrowserModule } from '@angular/platform-browser';
import { SummaryPricingUpdateCellTemplateComponent } from './components/summary-grid/templates/summary-notification-cell-template/summary-pricing-update-cell-template.component';
import { SummaryMissingPriceLaborCellTemplateComponent } from './components/summary-grid/templates/summary-notification-cell-template/summary-missing-pricelabor-cell-template.component';

export const summaryRoutes: Route[] = [
  {
    path: '',
    canActivate: [MepAuthenticateGuard],
    component: SummaryComponent,
    resolve: [SummaryResolverService],
    children: [
      { path: '', component: PricedItemsComponent },
      { path: 'priced-items', component: PricedItemsComponent },
    ],
  },
];
@NgModule({
  imports: [
    HcuiSharedUiModule,
    FormsModule,
    UtilsCommonModule,
    UiCommonModule,
    CommonModule,
    BrowserModule,
    ShareModule,
    RouterModule,
    DxDataGridModule,
    DxCheckBoxModule,
    DxPopupModule,
    DxNumberBoxModule,
    DxButtonModule,
    DxValidatorModule,
    DxValidationGroupModule,
    DxDropDownBoxModule,
    DxLookupModule,
    DxTooltipModule,
    DxToolbarModule,
    NgSelectModule,
    DxListModule,
    FeatureToggleModule,
    SharedContactsUiModule,
    TranslocoModule,
    TranslocoLocaleModule.init(),
    SharedUiModule,
  ],
  declarations: [
    SummaryComponent,
    SummaryNavigationComponent,
    PricedItemsComponent,
    ApplyDiscountComponent,
    MissingInformationWarningBoxComponent,
    GroupingComponent,
    PriceUpdateInformationBoxComponent,
    SendQuoteComponent,
    UniqueQuoteNameValidatorDirective,
    SummaryNewComponent,
    SummaryGridComponent,
    SummaryToolbarComponent,
    SummaryNotificationsComponent,
    SummaryHeaderComponent,
    SummaryDiscountMultiplierCellTemplateComponent,
    SummaryPricePerUnitCellTemplateComponent,
    SummaryPricingUpdateCellTemplateComponent,
    SummaryMissingPriceLaborCellTemplateComponent,
  ],
  exports: [
    SummaryComponent,
    PricedItemsComponent,
    SummaryNavigationComponent,
    ApplyDiscountComponent,
    SummaryDiscountMultiplierCellTemplateComponent,
    SummaryPricePerUnitCellTemplateComponent,
    SummaryPricingUpdateCellTemplateComponent,
    SummaryMissingPriceLaborCellTemplateComponent,
  ],
  providers: [SummaryResolverService, PricedItemsOrderService, NotificationService],
})
export class HcuiSummaryFeatureModule {}
