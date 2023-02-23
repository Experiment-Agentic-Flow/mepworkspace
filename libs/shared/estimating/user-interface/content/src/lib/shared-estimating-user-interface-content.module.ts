import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemCatalogNumberComponent } from './components/item-catalog-number/item-catalog-number.component';
import { ItemDescriptionComponent } from './components/item-description/item-description.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { NgSelectModule } from '@ng-select/ng-select';
import { ItemSizeComponent } from './components/item-size/item-size.component';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [FormsModule, CommonModule, TranslocoModule, TranslocoLocaleModule.forRoot(), NgSelectModule],
  declarations: [ItemDescriptionComponent, ItemCatalogNumberComponent, ItemSizeComponent],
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
  exports: [ItemDescriptionComponent, ItemCatalogNumberComponent, ItemSizeComponent],
})
export class SharedEstimatingUserInterfaceContentModule {}
