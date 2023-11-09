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
import { SvgCustomLoader } from '@hcworkspace/shared/utilities/svg-loader';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSplitModule } from 'angular-split';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { DxFormModule, DxPopupModule, DxToolbarModule, DxTooltipModule, DxTreeListModule } from 'devextreme-angular';
import { AssembliesGridComponent } from './components/assemblies/assemblies-grid.component';
import { AssemblyContentSearchComponent } from './components/assembly-content-search/assembly-content-search.component';
import { AssemblyDetailsGridComponent } from './components/assembly-details-grid/assembly-details-grid.component';
import { QuantityCellTemplateComponent } from './components/assembly-details-grid/configuration/grid-templates/quantity-cell-template.component';
import { AssemblyDetailsComponent } from './components/assembly-details/assembly-details.component';
import { AssemblyPriceLaborGridComponent } from './components/assembly-price-labor-grid/assembly-price-labor-grid.component';
import { AssemblyPriceLaborComponent } from './components/assembly-price-labor/assembly-price-labor.component';
import { FolderTreeComponent } from './components/folder-tree/folder-tree.component';
import { AssembliesComponent } from './containers/assemblies/assemblies.component';
import { AssemblyBuilderComponent } from './containers/assembly-builder/assembly-builder.component';
import { AssembliesGuard } from './services/assemblies.guard';
import { AssemblyItemsUpdateMonitor } from './services/assembly-items-update-monitor';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    AssembliesComponent,
    AngularSvgIconModule.forRoot({
      loader: {
        provide: SvgLoader,
        useClass: SvgCustomLoader,
         deps: [HttpClient],
      },
    }),
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
    AssembliesGuard,
    AssemblyItemsUpdateMonitor,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SharedAssembliesFeatureModule {}
