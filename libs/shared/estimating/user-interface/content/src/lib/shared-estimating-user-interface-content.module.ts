import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemCatalogNumberComponent } from './components/item-catalog-number/item-catalog-number.component';
import { ItemDescriptionComponent } from './components/item-description/item-description.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';

@NgModule({
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule.forRoot()],
  declarations: [ItemDescriptionComponent, ItemCatalogNumberComponent],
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
  exports: [ItemDescriptionComponent, ItemCatalogNumberComponent],
})
export class SharedEstimatingUserInterfaceContentModule {}
