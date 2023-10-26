import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QuotesAndOrdersListGridComponent } from './components/quotes-and-orders-list-grid/quotes-and-orders-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxButtonModule, DxDataGridModule, DxDrawerModule, DxDropDownButtonModule, DxTextAreaModule, DxTextBoxModule, DxToolbarModule, DxPopupModule, DxNumberBoxModule } from 'devextreme-angular';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';
import { QuotesAndOrdersStatusCellTemplateComponent } from './components/quotes-and-orders-list-grid/templates/quotes-and-orders-status-cell-template.component';
import { QuotesAndOrdersActionsCellTemplateComponent } from './components/quotes-and-orders-list-grid/templates/quotes-and-orders-actions-cell-template.component';
import { QuotesAndOrdersCustomCellTemplateComponent } from './components/quotes-and-orders-list-grid/templates/quotes-and-orders-custom-cell-template.component';
import { QuotesAndOrdersHeaderCustomCellTemplateComponent } from './components/quotes-and-orders-list-grid/templates/quotes-and-orders-header-custom-cell-template';
import { QuotesAndOrdersDateCellTemplateComponent } from './components/quotes-and-orders-list-grid/templates/quotes-and-orders-date-cell-template.component';
import { QuotesAndOrdersDetailsComponent } from './components/quotes-and-orders-details/quotes-and-orders-details.component';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { FormsModule } from '@angular/forms';
import { QuotesAndOrdersDetailsCustomCellTemplateComponent } from './components/quotes-and-orders-details/templates/quotes-and-orders-details-custom-cell-template.component';
import { QuotesAndOrdersDetailsHeaderCustomCellTemplateComponent } from './components/quotes-and-orders-details/templates/quotes-and-orders-details-header-custom-cell-template';
import { QuotesAndOrdersDetailsDateCellTemplateComponent } from './components/quotes-and-orders-details/templates/quotes-and-orders-details-date-cell-template.component';
import { QuotesAndOrdersDetailsGroupHeaderCustomCellTemplateComponent } from './components/quotes-and-orders-details/templates/quotes-and-orders-details-group-header-cell-template.component';
import { SharedUserInterfaceMepAppliedResultFilterModule} from '@hcworkspace/shared/user-interface/mep-applied-result-filter';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

export const QuoteAndOrdersFeatureRoute: Route[] = [
  {
    path: '',
    component: QuotesAndOrdersListGridComponent,
  },
  {
    path: 'details',
    component: QuotesAndOrdersDetailsComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(QuoteAndOrdersFeatureRoute),
    TranslocoModule,
    TranslocoLocaleModule,
    DxDataGridModule,
    SharedUserInterfaceMepChipsModule,
    DxDropDownButtonModule,
    DxDrawerModule,
    DxToolbarModule,
    DxButtonModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    DxTextAreaModule,
    DxTextBoxModule,
    DxPopupModule,
    DxNumberBoxModule,
    FormsModule,
    SharedUserInterfaceMepAppliedResultFilterModule,
    SharedUserInterfaceMepGridModule
  ],
  declarations: [
    QuotesAndOrdersListGridComponent,
    QuotesAndOrdersStatusCellTemplateComponent,
    QuotesAndOrdersActionsCellTemplateComponent,
    QuotesAndOrdersCustomCellTemplateComponent,
    QuotesAndOrdersHeaderCustomCellTemplateComponent,
    QuotesAndOrdersDateCellTemplateComponent,
    QuotesAndOrdersDetailsComponent,
    QuotesAndOrdersDetailsCustomCellTemplateComponent,
    QuotesAndOrdersDetailsHeaderCustomCellTemplateComponent,
    QuotesAndOrdersDetailsDateCellTemplateComponent,
    QuotesAndOrdersDetailsGroupHeaderCustomCellTemplateComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SxuiQuotesAndOrdersFeatureModule {}
