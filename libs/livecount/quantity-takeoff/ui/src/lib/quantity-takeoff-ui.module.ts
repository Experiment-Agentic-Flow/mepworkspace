import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ColumnOptionsContainerComponent } from './containers/column-options-container/column-options-container.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule
  ],
  declarations: [ColumnOptionsContainerComponent],
  exports: [
    ColumnOptionsContainerComponent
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
