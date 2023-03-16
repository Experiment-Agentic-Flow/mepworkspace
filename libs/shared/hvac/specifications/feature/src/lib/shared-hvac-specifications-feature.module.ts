import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedLegacyUiModule, UniqueItemNameDirective } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { ShellComponent } from './components/shell/shell.component';
import { SharedUserInterfaceMepTreeModule } from '@hcworkspace/shared/user-interface/mep-tree';
import { MaterialsComponent } from './components/materials/materials.component';
import { AngularSplitModule } from 'angular-split';
import { DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { EditDialogComponent } from './components/edit-dialog/edit-dialog.component';
import { MeasurementUnitsComponent } from './components/measurement-units/measurement-units.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';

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
    SharedUserInterfaceMepTreeModule
  ],
  declarations: [ShellComponent, MaterialsComponent, EditDialogComponent, MeasurementUnitsComponent, UserSettingsComponent],
  providers: [
    DatePipe,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
})
export class SharedHvacSpecificationsFeatureModule {}
