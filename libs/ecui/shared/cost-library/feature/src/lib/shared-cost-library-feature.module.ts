import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CreateCostlibraryComponent } from './components/cost-libraries/createcostlibrary/createcostlibrary.component';
import { CostLibrariesComponent } from '../lib/components/cost-libraries/libraries/costlibraries.component';
import { ViewCostLibrariesComponent } from '../lib/components/cost-libraries/viewcostlibraries/viewcostlibraries.component';
import { ItemRowContainerComponent } from '../lib/components/items/ItemRowContainer/ItemRowContainerComponent';
import { ItemsContainerComponent } from '../lib/components/items/ItemsContainer/ItemsContainerComponent';
import { CostLibrarySettingsComponent } from '../lib/components/cost-libraries/cost-library-settings/cost-library-settings.component';
import { EditAssembliesContainerComponent } from './components/assemblies/edit-assemblies-container/edit-assemblies-container.component';
import { EditAssembliesHeaderComponent } from './components/assemblies/edit-assemblies-header/edit-assemblies-header.component';
import { EditMemberComponent } from './components/assemblies/edit-member/edit-member.component';
import { EditVariableComponent } from './components/assemblies/edit-variable/edit-variable.component';
import { SystemlevelTablesComponent } from './components/systemlevel-tables/systemlevel-tables.component';
import { LibrariesComponent } from './containers/libraries/libraries.component';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CostLibraryComponent } from './containers/cost-library/cost-library.component';
import { ModalUrlService, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { SharedWorkBreakdownStructuresFeatureModule } from 'libs/ecui/shared/work-breakdown-structures/feature/src/lib/shared-work-breakdown-structures-feature.module';
import { AssembliesContainerComponent } from './containers/assemblies-container/assemblies-container.component';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { HttpClientModule } from '@angular/common/http';
import { MepAuthenticateGuard } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedApplicationNavigationFeatureModule } from '@hcworkspace/shared/application/navigation/feature';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
import { SharedLabEqDbFeatureModule } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';

const authGuards: any[] = [MepAuthenticateGuard];

export const librariesRoutes: Route[] = [
  { path: '', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'cost', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'costs/create', component: CreateCostlibraryComponent, canActivate: [...authGuards] },
  { path: 'costs/:costLibraryId', component: CostLibraryComponent, canActivate: [...authGuards] },
  { path: 'wbsType', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'units', component: LibrariesComponent, canActivate: [...authGuards] },
  { path: 'formulas', component: LibrariesComponent, canActivate: [...authGuards] },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ScrollingModule,
    DragDropModule,
    TranslocoModule,
    UiCommonModule,
    UtilsCommonModule,
    HttpClientModule,
    SharedWorkBreakdownStructuresFeatureModule,
    TranslocoLocaleModule.forRoot(),
    TwineSharedComponentsModule,
    SharedApplicationNavigationFeatureModule,
    SharedLabEqDbFeatureModule
  ],
  declarations: [
    CreateCostlibraryComponent,
    LibrariesComponent,
    CostLibrariesComponent,
    ViewCostLibrariesComponent,
    ItemRowContainerComponent,
    ItemsContainerComponent,
    CostLibrarySettingsComponent,
    EditAssembliesHeaderComponent,
    EditAssembliesContainerComponent,
    EditMemberComponent,
    EditVariableComponent,
    SystemlevelTablesComponent,
    AssembliesContainerComponent,
    CostLibraryComponent,
  ],
  providers: [CreateCostlibraryComponent],
  exports: [EditVariableComponent],
})
export class SharedCostLibraryFeatureModule {
  constructor(modalUrlService: ModalUrlService) {
    modalUrlService.register(['libraries/costs/create']);
  }
}
