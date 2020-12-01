import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { scopeName, scopeLoader, overrideTranslations } from './transloco.scope';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule.init()],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader
      },
      multi: true
    }
  ]
})
export class SharedContentProvidersBuildingDataFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
