import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { MEPLastEditComponent } from './components/last-edit/last-edit.component';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  declarations: [MEPLastEditComponent
  ],
  exports: [MEPLastEditComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedUserInterfaceMepLastEditModule {}
