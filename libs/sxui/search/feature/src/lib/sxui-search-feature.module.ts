import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route, RouterModule } from '@angular/router';
import { SearchComponent } from './containers/search/search.component';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { featureScopeLoader, featureScopeName } from './transloco.scope';
import { AddItemToBomPopupComponent } from './components/add-item-to-bom-popup/add-item-to-bom-popup.component';
import { DxCheckBoxModule, DxPopupModule, DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import { DxiToolbarItemModule } from 'devextreme-angular/ui/nested';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { AddBomPopupComponent } from './components/add-bom-popup/add-bom-popup.component';

export const searchFeatureRoutes: Route[] = [
  {
    path: '',
    component: SearchComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(searchFeatureRoutes),
    SharedContentUnifiedSearchFeatureModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
    DxCheckBoxModule,
    DxPopupModule,
    DxSelectBoxModule,
    DxTemplateModule,
    DxiToolbarItemModule,
    FormsModule,
    NgSelectModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  declarations: [SearchComponent, AddItemToBomPopupComponent, AddBomPopupComponent],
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
})
export class SxuiSearchFeatureModule {}
