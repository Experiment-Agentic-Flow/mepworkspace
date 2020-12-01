import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { overrideTranslation, scopeLoader, scopeNameSwiss, scopeNameUK } from './transloco.scope';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule.init()],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeNameUK,
        loader: scopeLoader(scopeNameUK)
      },
      multi: true
    },
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeNameSwiss,
        loader: scopeLoader(scopeNameSwiss)
      },
      multi: true
    }
  ]
})
export class SharedContentProvidersLuckinsFeatureModule {
  static overrideInLibTranslation(translation: any) {
    overrideTranslation(translation);
  }
}
