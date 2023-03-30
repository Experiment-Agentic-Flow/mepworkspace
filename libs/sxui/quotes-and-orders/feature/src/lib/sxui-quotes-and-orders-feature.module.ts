import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QuotesAndOrdersListGridComponent } from './components/quotes-and-orders-list-grid/quotes-and-orders-list-grid.component';
import { Route, RouterModule } from '@angular/router';

export const QuoteAndOrdersFeatureRoute: Route[] = [
  {
    path: '',
    component: QuotesAndOrdersListGridComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(QuoteAndOrdersFeatureRoute),
  ],
  declarations: [QuotesAndOrdersListGridComponent]
})
export class SxuiQuotesAndOrdersFeatureModule {}
