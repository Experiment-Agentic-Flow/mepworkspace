import { MatTabsModule } from '@angular/material/tabs';
import { BomCellTemplateComponent } from './components/order-list-grid/templates/bom-cell-template.component';
import { PurchaseOrderCellTemplateComponent } from './components/order-list-grid/templates/purchase-order-cell-template.component';
import { OrderProjectNameCellTemplateComponent } from './components/order-list-grid/templates/order-project-name-cell-template.component';
import { OrderStatusCellTemplateComponent } from './components/order-list-grid/templates/order-status-cell-template.components';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { OrdersComponent } from './containers/orders/orders.component';
import { OrderDetailsComponent } from './components/order-details/order-details.component';
import { OrderItemsComponent } from './components/order-items/order-items.component';
import { OrderItemsCellTemplateComponent } from './components/order-items/templates/order-items-cell-template.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { OrderSelectionComponent } from './components/order-selection/order-selection.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { CanDeactivateGuard } from '@hcworkspace/shared/utilities/routing';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedContactsUiModule } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { DxCheckBoxModule, DxDateBoxModule, DxSelectBoxModule, DxTooltipModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { QuoteAndOrderListComponent } from './containers/quote-and-order-list/quote-and-order-list.component';
import { MyQuotesAndOrdersComponent } from './containers/my-orders/my-quotes-and-orders.component';
import { OrderListGridComponent } from './components/order-list-grid/order-list-grid.component';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { OrderItemsResolutionCellTemplateComponent } from './components/order-items/templates/order-items-resolution-cell-template/order-items-resolution-cell-template.component';
import {MatIconModule} from '@angular/material/icon';
import {MatExpansionModule} from '@angular/material/expansion';
import { OrderErpSyncStatusCellTemplateComponent } from './components/order-list-grid/templates/order-erp-sync-status-cell-template.component';
import { TotalCostCellTemplateComponent } from './components/order-items/templates/total-cost-cell-template.component';
import { SharedMepCivicAddressModule } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { OrderTotalCostCellTemplateComponent } from './components/order-list-grid/templates/order-total-cost-cell-template.component';
import {SharedUserInterfaceMepAppliedResultFilterModule} from '@hcworkspace/shared/user-interface/mep-applied-result-filter';
import { ComparisonItemComponent } from './components/comparison-item-component/comparison-item-component';
import { ComponentNameCellTemplateComponent } from './components/order-items/templates/component-name-cell-template.component'
import { MyQuotesOrdersResolver } from './services/my-quotes-orders-resolver.service';
import { QuotesOrdersListResolver } from './services/quotes-orders-list-resolver.service';
import { SxuiOrdersDataAccessModule } from '@hcworkspace/sxui/orders/data-access';
import { OrderDetailsCardComponent } from "./components/order-details-card/order-details-card.component";
import { OrderItemsCardComponent } from "./components/order-items-card/order-items-card.component";
import { SharedUserInterfaceMepLastEditModule } from '@hcworkspace/shared/user-interface/mep-last-edit';
import { ShowMoreComponent } from "./components/show-more/show-more.component";
import { SyncChangesComponent } from "./components/sync-changes-component/sync-changes.component";
import { StepperComponent } from "./components/stepper/stepper.component";
import { MatMenu, MatMenuItem, MatMenuModule } from "@angular/material/menu";
import { AddressDetailsComponent } from "./components/address-details/address-details.component";
import { MatRadioButton, MatRadioGroup } from "@angular/material/radio";

export const ordersFeatureRoutes: Route[] = [
  {
    path: '',
    component: OrdersComponent,
    canDeactivate: [CanDeactivateGuard]
  },
  {
    path: 'myquotesandorders',
    component: MyQuotesAndOrdersComponent,
    data:{
      menuType: "Home",
      menuItemIds: ['menuMyQuotesAndOrders']
    },
    resolve: { MyQuotesOrdersResolver }
  },
  {
    path: 'quoteandorderlist',
    component: QuoteAndOrderListComponent,
    data:{
      menuType: "Home",
      menuItemIds: ['menuProjects'],
    },
    resolve: { QuotesOrdersListResolver }
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(ordersFeatureRoutes),
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxTooltipModule,
    NgSelectModule,
    DxSelectBoxModule,
    DxCheckBoxModule,
    DxDateBoxModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedLegacyUiModule,
    SharedContactsUiModule,
    SharedLegacyUtilsCommonModule,
    SharedUserInterfaceMepChipsModule,
    SharedMepCivicAddressModule,
    MatTabsModule,
    MatIconModule,
    MatExpansionModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepAppliedResultFilterModule,
    SxuiOrdersDataAccessModule,
    SharedUserInterfaceMepLastEditModule,
    MatMenu,
    MatMenuItem,
    MatMenuModule,
    MatRadioButton,
    MatRadioGroup
  ],
  declarations: [
    OrdersComponent,
    OrderDetailsComponent,
    OrderDetailsCardComponent,
    OrderItemsCardComponent,
    OrderItemsComponent,
    OrderItemsCellTemplateComponent,
    OrderItemsResolutionCellTemplateComponent,
    OrderSelectionComponent,
    QuoteAndOrderListComponent,
    MyQuotesAndOrdersComponent,
    OrderListGridComponent,
    OrderStatusCellTemplateComponent,
    PurchaseOrderCellTemplateComponent,
    OrderProjectNameCellTemplateComponent,
    BomCellTemplateComponent,
    TotalCostCellTemplateComponent,
    OrderErpSyncStatusCellTemplateComponent,
    OrderTotalCostCellTemplateComponent,
    ComparisonItemComponent,
    ComponentNameCellTemplateComponent,
    ShowMoreComponent,
    SyncChangesComponent,
    StepperComponent,
    AddressDetailsComponent,
  ],
  exports: [
    OrderListGridComponent,
    ShowMoreComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SxuiOrdersFeatureModule {}
