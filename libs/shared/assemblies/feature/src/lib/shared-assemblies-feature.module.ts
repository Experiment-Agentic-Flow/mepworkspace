import { AssemblyContentSearchComponent } from './components/assembly-content-search/assembly-content-search.component';
import { AssemblyBuilderComponent } from './containers/assembly-builder/assembly-builder.component';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FlexLayoutModule } from '@angular/flex-layout';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HcuiContentProvidersFeatureModule } from '@hcworkspace/hcui/content-providers/feature';
import { SharedAssembliesModelModule } from '@hcworkspace/shared/assemblies/model';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedLegacyUiCommonModule } from '@hcworkspace/shared/legacy/ui-common';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { SharedUserInterfaceMepToolbarModule } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AngularSplitModule } from 'angular-split';
import { AssembliesGridComponent } from './components/assemblies/assemblies-grid.component';
import { FolderTreeComponent } from './components/folder-tree/folder-tree.component';
import { AssembliesComponent } from './containers/assemblies/assemblies.component';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxFormModule, DxPopupModule, DxToolbarModule, DxTreeListModule } from 'devextreme-angular';
import { AssemblyPriceLaborGridComponent } from './components/assembly-price-labor-grid/assembly-price-labor-grid.component';
import { AssemblyPriceLaborComponent } from './components/assembly-price-labor/assembly-price-labor.component';
import { ManageFolderComponent } from './components/manage-folder/manage-folder.component';
import { QuantityCellTemplateComponent } from './components/assembly-details-grid/configuration/grid-templates/quantity-cell-template.component';
import { AssemblyDetailsGridComponent } from './components/assembly-details-grid/assembly-details-grid.component';
import { AssemblyDetailsComponent } from './components/assembly-details/assembly-details.component';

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
    TranslocoLocaleModule.init(),
    SharedUserInterfaceMepGridModule,
    SharedUserInterfaceMepToolbarModule,
    SharedLegacyUiCommonModule,
    SharedLegacyUiModule,
    SharedAssembliesModelModule,
    SharedContentSearchFeatureModule,
    DxToolbarModule,
    AngularSvgIconModule,
    HcuiContentProvidersFeatureModule,
    FlexLayoutModule,
  ],
  declarations: [
    FolderTreeComponent,
    AssembliesComponent,
    AssembliesGridComponent,
    AssemblyBuilderComponent,
    AssemblyDetailsComponent,
    AssemblyDetailsGridComponent,
    AssemblyContentSearchComponent,
    AssemblyPriceLaborComponent,
    AssemblyPriceLaborGridComponent,
    ManageFolderComponent,
    QuantityCellTemplateComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, loader: featureScopeLoader },
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SharedAssembliesFeatureModule { }
