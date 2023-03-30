import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QuotesAndOrdersListGridComponent } from './components/quotes-and-orders-list-grid/quotes-and-orders-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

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
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  declarations: [QuotesAndOrdersListGridComponent]
})
export class SxuiQuotesAndOrdersFeatureModule {}
