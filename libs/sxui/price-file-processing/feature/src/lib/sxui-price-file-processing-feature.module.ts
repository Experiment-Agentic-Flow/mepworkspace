import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceFileProcessingListGridComponent } from './components/price-file-processing-list-grid/price-file-processing-list-grid.component';
import { Route, RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

export const priceFileProcessingFeatureRoute: Route[] = [
  {
    path: '',
    component: PriceFileProcessingListGridComponent,
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(priceFileProcessingFeatureRoute),
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  declarations: [
    PriceFileProcessingListGridComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SxuiPriceFileProcessingFeatureModule {}
