import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffItemDescriptionComponent } from './components/takeoff-item-description/takeoff-item-description.component';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [TakeoffItemDescriptionComponent],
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
  exports: [TakeoffItemDescriptionComponent]
})
export class SharedEstimatingUserInterfaceContentModule {}
