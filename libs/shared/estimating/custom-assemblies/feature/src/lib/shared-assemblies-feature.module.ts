import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, ModuleWithProviders, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedAssembliesModelModule } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSplitModule } from 'angular-split';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxFormModule, DxPopupModule, DxToolbarModule, DxTooltipModule, DxTreeListModule } from 'devextreme-angular';
import { AssembliesIndustryToolbarComponent } from './components/assemblies-industry-toolbar/assemblies-industry-toolbar.component';
import { AssembliesGridComponent } from './components/assemblies/assemblies-grid.component';
import { AssemblyContentSearchComponent } from './components/assembly-content-search/assembly-content-search.component';
import { AssemblyDetailsGridComponent } from './components/assembly-details-grid/assembly-details-grid.component';
import { QuantityCellTemplateComponent } from './components/assembly-details-grid/configuration/grid-templates/quantity-cell-template.component';
import { AssemblyDetailsComponent } from './components/assembly-details/assembly-details.component';
import { AssemblyPriceLaborGridComponent } from './components/assembly-price-labor-grid/assembly-price-labor-grid.component';
import { AssemblyPriceLaborComponent } from './components/assembly-price-labor/assembly-price-labor.component';
import { FolderTreeComponent } from './components/folder-tree/folder-tree.component';
import { ManageFolderComponent } from './components/manage-folder/manage-folder.component';
import { AssembliesFeatureConfig } from './config/assemblies-feature.config';
import { AssembliesComponent } from './containers/assemblies/assemblies.component';
import { AssemblyBuilderComponent } from './containers/assembly-builder/assembly-builder.component';
import { AssembliesGuard } from './services/assemblies.guard';
import { AssemblyItemsUpdateMonitor } from './services/assembly-items-update-monitor';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { svgCustomLoaderFactory } from '@hcworkspace/shared/utilities/routing';

@NgModule({
  imports: [
    CommonModule,
    DxTreeListModule,
    DxPopupModule,
    FormsModule,
    DxFormModule,
    ReactiveFormsModule,
    AngularSplitModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepNavigationBreadcrumbsModule,
    SharedLegacyUiCommonModule,
    SharedLegacyUiModule,
    SharedAssembliesModelModule,
    SharedContentUnifiedSearchFeatureModule,
    DxToolbarModule,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useFactory: svgCustomLoaderFactory,
        deps: [ HttpClient]
      },
    }),
    DxTooltipModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [
    FolderTreeComponent,
    AssembliesComponent,
    AssembliesGridComponent,
    AssemblyBuilderComponent,
    AssemblyDetailsComponent,
    AssemblyContentSearchComponent,
    AssemblyDetailsGridComponent,
    AssemblyPriceLaborComponent,
    AssemblyPriceLaborGridComponent,
    ManageFolderComponent,
    QuantityCellTemplateComponent,
    AssembliesIndustryToolbarComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
    AssembliesGuard,
    AssemblyItemsUpdateMonitor,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SharedAssembliesFeatureModule {
  static forRoot(config: AssembliesFeatureConfig): ModuleWithProviders<SharedAssembliesFeatureModule> {
    return {
      ngModule: SharedAssembliesFeatureModule,
      providers: [{ provide: AssembliesFeatureConfig, useValue: config }],
    };
  }
}
