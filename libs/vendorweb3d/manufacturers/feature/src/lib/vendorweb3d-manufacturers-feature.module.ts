import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { featureScopeFactory } from './transloco.scope';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ManufacturersComponent } from './containers/manufacturers/manufacturers.component';
import { ManufacturerTileComponent } from './components/manufacturer-tile/manufacturer-tile.component';
import { ManufacturerGridComponent } from './components/manufacturer-grid/manufacturer-grid.component';
import { Vendorweb3dSharedFeatureModule } from '@hcworkspace/vendorweb3d/shared/feature';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

export const manufacturersRoutes: Route[] = [
  {
    path: '',
    component: ManufacturersComponent,
  },
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(manufacturersRoutes),
    SharedMepAuthenticateDataAccessModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    TranslocoDirective,
    Vendorweb3dSharedFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    ManufacturersComponent,
    ManufacturerTileComponent,
    ManufacturerGridComponent
  ],
  exports: [],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class Vendorweb3dManufacturersFeatureModule {}
