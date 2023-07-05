import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemCatalogNumberComponent } from './components/item-catalog-number/item-catalog-number.component';
import { ItemDescriptionComponent } from './components/item-description/item-description.component';
import { ItemSizeComponent } from './components/item-size/item-size.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { ItemTypeComponent } from './components/item-type/item-type.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ItemManufacturerComponent } from './components/item-manufacturer/item-manufacturer.component';

@NgModule({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    NgSelectModule,
    SharedLegacyUiModule,
  ],
  declarations: [
    ItemDescriptionComponent,
    ItemCatalogNumberComponent,
    ItemSizeComponent,
    ItemTypeComponent,
    ItemManufacturerComponent,
  ],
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
  exports: [
    ItemDescriptionComponent,
    ItemCatalogNumberComponent,
    ItemSizeComponent,
    ItemTypeComponent,
    ItemManufacturerComponent,
  ],
})
export class SharedEstimatingUserInterfaceContentModule {}
