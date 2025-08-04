import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlternateDialogComponent } from './components/alternate-dialog/alternate-dialog.component';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule
  ],
  declarations: [AlternateDialogComponent],
  exports: [AlternateDialogComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ]
})
export class SharedUserInterfaceMepAlternateDialogModule {}
