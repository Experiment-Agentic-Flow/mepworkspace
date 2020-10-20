import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { NgSelectModule } from '@ng-select/ng-select';
import { SUMMARY_FEATURE_KEY, initialState as summaryInitialState, summaryReducer } from './+state/summary.reducer';
import { SummaryEffects } from './+state/summary.effects';
import { SummaryFacade } from './+state/summary.facade';
import { SummaryComponent } from './containers/summary.component';
import { PricedItemsComponent } from './components/priced-items/priced-items.component';
import { SummaryNavigationComponent } from './components/summary-navigation/summary-navigation.component';
import { SummaryConfig } from './config/summary.config';
import {
  DxDataGridModule, DxCheckBoxModule,
  DxPopupModule, DxButtonModule, DxTooltipModule,
  DxValidatorModule, DxValidationGroupModule, DxNumberBoxModule, DxDropDownBoxModule, DxListModule, DxLookupModule
} from 'devextreme-angular';
import { SummaryService } from './services/summary.service';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { SummaryResolverService } from './services/summary-resolver.service';
import { ApplyDiscountComponent } from './components/apply-discount/apply-discount.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { ShareModule } from '@hcworkspace/share';
import { PricedItemsOrderService } from './services/priced-items-order.service';
import { MissingInformationWarningBoxComponent } from './components/priced-items/missing-information-warning-box/missing-information-warning-box.component';
import { GroupingComponent } from './components/priced-items/grouping/grouping.component';
import { FormsModule } from '@angular/forms';
import { PriceUpdateInformationBoxComponent } from './components/priced-items/price-update-information-box/price-update-information-box.component';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { UniqueQuoteNameValidatorDirective } from './components/send-quote/unique-quote-name.directive';
import { SendQuoteComponent } from './components/send-quote/send-quote.component';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { ContactsUiModule } from '@hcworkspace/contacts/ui';
import { ContactPopupComponent } from 'libs/contacts/ui/src/lib/shared/contact-popup/contact-popup.component';

export const summaryRoutes: Route[] =
  [
    {
      path: '', canActivate: [MepAuthGuard], component: SummaryComponent, resolve: [SummaryResolverService],
      children: [
        { path: '', component: PricedItemsComponent, },
        { path: 'priced-items', component: PricedItemsComponent }
      ]
    },
    { path:'contact', outlet:'popup', component: ContactPopupComponent}
  ];
@NgModule({
  imports: [
    FormsModule,
    UtilsCommonModule,
    UiCommonModule,
    CommonModule,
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
    NgSelectModule,
    DxListModule,
    FeatureToggleModule,
    ContactsUiModule,
    StoreModule.forFeature(SUMMARY_FEATURE_KEY, summaryReducer, { initialState: summaryInitialState }),
    EffectsModule.forFeature([SummaryEffects]),
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    SummaryComponent, SummaryNavigationComponent, PricedItemsComponent, ApplyDiscountComponent,
    MissingInformationWarningBoxComponent, GroupingComponent, PriceUpdateInformationBoxComponent,
    SendQuoteComponent, UniqueQuoteNameValidatorDirective
  ],
  exports: [
    SummaryComponent, PricedItemsComponent, SummaryNavigationComponent, ApplyDiscountComponent
  ],
  providers: [SummaryFacade, SummaryService, SummaryResolverService, PricedItemsOrderService]
})
export class SummaryModule {
  static forRoot(config: SummaryConfig): ModuleWithProviders<SummaryModule> {
    return {
      ngModule: SummaryModule,
      providers: [{ provide: SummaryConfig, useValue: config }]
    };
  }
}
