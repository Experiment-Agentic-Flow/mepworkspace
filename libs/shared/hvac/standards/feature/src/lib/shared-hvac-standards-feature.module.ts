import { SharedUserInterfaceMepCardModule } from '@hcworkspace/shared/user-interface/mep-card';
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedLegacyUtilsCommonModule } from '@hcworkspace/shared/legacy/utils-common';
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { ShellComponent } from './components/shell/shell.component';
import { UnderConstructionComponent } from './components/under-construction/under-construction.component';
import { SharedUserInterfaceMepTreeModule } from '@hcworkspace/shared/user-interface/mep-tree';
import { MaterialsComponent } from './components/materials/materials.component';
import { AngularSplitModule } from 'angular-split';
import { ManageDialogComponent } from './components/manage-dialog/manage-dialog.component';
import {
  DxPopupModule,
  DxDropDownBoxModule,
  DxLookupModule,
  DxTemplateModule,
  DxToolbarModule,
  DxTreeViewModule
} from 'devextreme-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { WeightCellTemplateComponent } from './components/material-details/templates/weight-cell-template.component';
import { MaterialDetailsComponent } from './components/material-details/material-details.component';
import { SharedHvacSettingsFeatureModule } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { FlatSheetPriceCellTemplateComponent } from './components/material-details/templates/flat-sheet-price-cell-template.component';
import { StandardsComponent } from './components/standards/standards.component';
import { StandardPropertiesComponent } from './components/standard-properties/standard-properties.component';
import { GeneralPropertiesComponent } from './components/standard-properties/general-properties/general-properties.component';
import { SharedHvacStandardsModelModule } from '@hcworkspace/shared/hvac/standards/model';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { PressureClassesComponent } from './components/pressure-classes/pressure-classes.component';
import { DimensionCellTemplateComponent } from './components/dimensions/templates/dimension-cell-template.component';
import { CreatePopoverMenuComponent } from './components/standards/create-popover-menu/create-popover-menu.component';
import { DimensionsComponent } from './components/dimensions/dimensions.component';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { DimensionPanelComponent } from './components/dimensions/dimension-panel/dimension-panel.component';
import { HvacProjectsComponent } from './components/projects/hvac-projects.component';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import {
  ProjectsEffects,
  SharedPlatformProjectsDataAccessModule,
} from '@hcworkspace/shared/platform/projects/data-access';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AdditionalProjectFieldsComponent } from './components/projects/additional-project-fields/additional-project-fields.component';
import { EffectsModule } from '@ngrx/effects';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ImportDialogComponent } from './components/import-dialog/import-dialog.component';
import { UnitConversionService } from './services/unit-conversion.service';
import { PropertiesConfigurationService } from './services/properties-configuration.service';

@NgModule({
    imports: [
        BrowserAnimationsModule,
        CommonModule,
        AngularSplitModule,
        AngularSvgIconModule.forRoot({
            loader: {
                provide: SvgLoader,
                useClass: SvgCustomLoader,
                deps: [HttpClient],
            },
        }),
        SharedPlatformProjectsFeatureModule,
        DxPopupModule,
        DxTemplateModule,
        DxTreeViewModule,
        DxToolbarModule,
        DxLookupModule,
        DxDropDownBoxModule,
        NgSelectModule,
        FormsModule,
        ReactiveFormsModule,
        TranslocoModule,
        TranslocoLocaleModule,
        SharedUserInterfaceMepGridModule,
        SharedUserInterfaceMepNavigationBreadcrumbsModule,
        SharedLegacyUiModule,
        SharedPlatformProjectsModelModule,
        SharedPlatformProjectsDataAccessModule,
        SharedLegacyUtilsCommonModule,
        SharedUserInterfaceMepCardModule,
        SharedUserInterfaceMepTreeModule,
        SharedHvacSettingsFeatureModule,
        SharedHvacStandardsModelModule,
        SharedUserInterfaceMepDialogModule,
        SharedUserInterfaceMepSliderPanelModule,
        EffectsModule.forFeature([ProjectsEffects]),
        SharedUserInterfaceMepSpinnerModule,
        ShellComponent,
        MaterialsComponent,
        HvacProjectsComponent,
        ManageDialogComponent,
        MaterialDetailsComponent,
        WeightCellTemplateComponent,
        FlatSheetPriceCellTemplateComponent,
        DimensionCellTemplateComponent,
        UnderConstructionComponent,
        StandardsComponent,
        StandardPropertiesComponent,
        GeneralPropertiesComponent,
        PressureClassesComponent,
        DimensionsComponent,
        DimensionPanelComponent,
        CreatePopoverMenuComponent,
        AdditionalProjectFieldsComponent,
        ImportDialogComponent,
    ],
    providers: [
        DatePipe,
        {
            provide: TRANSLOCO_SCOPE,
            useValue: { scope: featureScopeName, loader: featureScopeLoader },
            multi: true,
        },
        UnitConversionService,
        PropertiesConfigurationService
    ],
})
export class SharedHvacStandardsFeatureModule { }
