import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { ItemCatalogNumberComponent } from './components/item-catalog-number/item-catalog-number.component';
import { ItemDescriptionComponent } from './components/item-description/item-description.component';
import { ItemSizeComponent } from './components/item-size/item-size.component';
import { featureScopeFactory } from './transloco.scope';
import { ItemTypeComponent } from './components/item-type/item-type.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { ItemManufacturerComponent } from './components/item-manufacturer/item-manufacturer.component';
import { MepGridCellComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { LaborHoursCellTemplateComponent } from './components/labor-hours-cell-template/labor-hours-cell-template.component';

@NgModule({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    NgSelectModule,
    SharedLegacyUiModule,
    MepGridCellComponent,
    ItemDescriptionComponent,
    LaborHoursCellTemplateComponent
  ],
  declarations: [
    ItemCatalogNumberComponent,
    ItemSizeComponent,
    ItemTypeComponent,
    ItemManufacturerComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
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
