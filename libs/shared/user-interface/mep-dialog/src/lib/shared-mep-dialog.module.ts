import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { DialogCloseDirective } from '@ngneat/dialog';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { CustomDialogComponent } from './components/custom-dialog/custom-dialog.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [CommonModule, DialogCloseDirective, TranslocoModule, DxTooltipModule],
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
