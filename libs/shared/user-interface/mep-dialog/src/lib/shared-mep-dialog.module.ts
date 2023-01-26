import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomDialogComponent } from './components/custom-dialog/custom-dialog.component';
import { DialogModule } from '@ngneat/dialog';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [CommonModule, DialogModule.forRoot(), TranslocoModule],
  declarations: [CustomDialogComponent],
  exports: [CustomDialogComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: featureScopeName,
        loader: featureScopeLoader,
      },
      multi: true,
    },
  ],
})
export class SharedUserInterfaceMepDialogModule {}
