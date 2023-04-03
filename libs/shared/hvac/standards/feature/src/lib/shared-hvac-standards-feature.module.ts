import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { ShellComponent } from './components/shell/shell.component';
import { UnderConstructionComponent } from './components/under-construction/under-construction.component';
import { SharedUserInterfaceMepTreeModule } from '@hcworkspace/shared/user-interface/mep-tree';
import { MaterialsComponent } from './components/materials/materials.component';
import { AngularSplitModule } from 'angular-split';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { EditDialogComponent } from './components/edit-dialog/edit-dialog.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { WeightCellTemplateComponent } from './components/material-details/templates/weight-cell-template.component';
import { MaterialDetailsComponent } from './components/material-details/material-details.component';
import { SharedHvacSettingsFeatureModule } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { FlatSheetPriceCellTemplateComponent } from './components/material-details/templates/flat-sheet-price-cell-template.component';
import { StandardsComponent } from './components/standards/standards.component';

@NgModule({
  imports: [
    CommonModule,
    AngularSplitModule,
    SharedPlatformProjectsFeatureModule,
    DxPopupModule,
    DxTemplateModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    TranslocoLocaleModule,
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    SharedUserInterfaceMepCardModule,
    SharedUserInterfaceMepTreeModule,
    SharedHvacSettingsFeatureModule
  ],
  declarations: [
    ShellComponent,
    MaterialsComponent,
    EditDialogComponent,
    MaterialDetailsComponent,
    WeightCellTemplateComponent,
    FlatSheetPriceCellTemplateComponent,
    UnderConstructionComponent,
    StandardsComponent
  ],
  providers: [
    DatePipe,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedHvacStandardsFeatureModule {}
