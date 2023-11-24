import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ColumnOptionsComponent } from './components/column-options/column-options.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    ColumnOptionsComponent
  ],
  declarations: [],
  exports: [
    ColumnOptionsComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class QuantityTakeoffUiModule {}
