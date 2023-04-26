import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { CustomItemsTakeoffComponent } from './components/custom-items-takeoff/custom-items-takeoff.component';
import { overrideTranslations, scopeLoader, scopeName } from './transloco.scope';
import { CustomItemGridConfigFactory } from './components/custom-item-grid/configuration/custom-item-grid-config-factory';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { CustomItemGridComponent } from './components/custom-item-grid/custom-item-grid.component';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

export const takeoffCustomItemsFeatureRoutes: Route[] = [
  {
    path: 'takeoff',
    component: CustomItemsTakeoffComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(takeoffCustomItemsFeatureRoutes),
    DxDataGridModule,
    SharedUserInterfaceMepGridModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [CustomItemsTakeoffComponent, CustomItemGridComponent],
  providers: [
    CustomItemGridConfigFactory,
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
  exports: [CustomItemsTakeoffComponent, CustomItemGridComponent]
})
export class HcuiTakeoffCustomItemsFeatureModule {
  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
