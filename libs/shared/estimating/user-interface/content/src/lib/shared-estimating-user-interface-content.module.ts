import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemDescriptionComponent } from './components/item-description/item-description.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [ItemDescriptionComponent],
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
  exports: [ItemDescriptionComponent]
})
export class SharedEstimatingUserInterfaceContentModule {}
