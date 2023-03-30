import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QuotesAndOrdersListGridComponent } from './components/quotes-and-orders-list-grid/quotes-and-orders-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule } from 'devextreme-angular';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const QuoteAndOrdersFeatureRoute: Route[] = [
  {
    path: '',
    component: QuotesAndOrdersListGridComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(QuoteAndOrdersFeatureRoute),
    TranslocoModule,
    TranslocoLocaleModule,
    DxDataGridModule,
  ],
  declarations: [QuotesAndOrdersListGridComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SxuiQuotesAndOrdersFeatureModule {}
