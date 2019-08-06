import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { NgSelectModule } from '@ng-select/ng-select';
import { MepAuthGuard } from '@hcworkspace/authenticate';
import { SUMMARY_FEATURE_KEY, initialState as summaryInitialState, summaryReducer } from './+state/summary.reducer';
import { SummaryEffects } from './+state/summary.effects';
import { SummaryFacade } from './+state/summary.facade';
import { SummaryComponent } from './containers/summary.component';
import { PricedItemsComponent } from './components/priced-items/priced-items.component';
import { SummaryNavigationComponent } from './components/summary-navigation/summary-navigation.component';
import { SummaryConfig } from './config/summary.config';
import {
  DxDataGridModule, DxCheckBoxModule,
  DxPopupModule, DxButtonModule,
  DxValidatorModule, DxValidationGroupModule, DxNumberBoxModule, DxDropDownBoxModule, DxListModule, DxSelectBoxComponent, DxSelectBoxModule
} from 'devextreme-angular';
import { QuotedItemsComponent } from './components/quoted-items/quoted-items.component';
import { SummaryService } from './services/summary.service';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ItemsFromTakeoffComponent } from './components/items-from-takeoff/items-from-takeoff.component';
import { SummaryResolverService } from './services/summary-resolver.service';
import { ApplyDiscountComponent } from './components/apply-discount/apply-discount.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { ShareModule } from '@hcworkspace/share';
import { PricedItemsOrderService } from './services/priced-items-order.service';
import { MissingInformationWarningBoxComponent } from './components/priced-items/missing-information-warning-box/missing-information-warning-box.component';
import { GroupingComponent } from './components/priced-items/grouping/grouping.component';
import { FormsModule } from '@angular/forms';
import { PriceUpdateInformationBoxComponent } from './components/priced-items/price-update-information-box/price-update-information-box.component';

export const summaryRoutes: Route[] =
  [
    {
      path: '', canActivate: [MepAuthGuard], component: SummaryComponent, resolve: [SummaryResolverService],
      children: [
        { path: '', component: PricedItemsComponent, },
        { path: 'priced-items', component: PricedItemsComponent },
        { path: 'quoted-items', component: QuotedItemsComponent }
      ]
    }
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
    NgSelectModule,
    DxListModule,
    StoreModule.forFeature(SUMMARY_FEATURE_KEY, summaryReducer, { initialState: summaryInitialState }),
    EffectsModule.forFeature([SummaryEffects])

  ],
  declarations: [
    SummaryComponent, SummaryNavigationComponent, QuotedItemsComponent, PricedItemsComponent, ItemsFromTakeoffComponent, ApplyDiscountComponent, 
    MissingInformationWarningBoxComponent, GroupingComponent, PriceUpdateInformationBoxComponent
  ],
  exports: [
    SummaryComponent, PricedItemsComponent, QuotedItemsComponent, SummaryNavigationComponent, ItemsFromTakeoffComponent, ApplyDiscountComponent
  ],
  providers: [SummaryFacade, SummaryService, SummaryResolverService, PricedItemsOrderService]
})
export class SummaryModule {
  static forRoot(config: SummaryConfig): ModuleWithProviders {
    return {
      ngModule: SummaryModule,
      providers: [{ provide: SummaryConfig, useValue: config }]
    };
  }
}
