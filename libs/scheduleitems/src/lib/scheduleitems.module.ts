import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { ScheduleItemsComponent } from './containers/scheduleitems/scheduleitems.component';
import { TranslocoModule } from '@ngneat/transloco';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ScheduleItemsListComponent } from './components/scheduleitems-list/scheduleitems-list.component';
import { DxDataGridModule, DxButtonModule } from 'devextreme-angular';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromScheduleitems from './+state/scheduleitems/scheduleitems.reducer';
import { ScheduleitemsEffects } from './+state/scheduleitems/scheduleitems.effects';
import { ScheduleitemsFacade } from './+state/scheduleitems/scheduleitems.facade';
import { ScheduleItemConfig } from './config/scheduleitem.config';

export const scheduleItemsRoutes: Route[] = [
  { path: '', component: ScheduleItemsComponent, canActivate: [MepAuthGuard] }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    UtilsCommonModule,
    DxButtonModule,
    DxDataGridModule,
    StoreModule.forFeature(fromScheduleitems.SCHEDULEITEMS_FEATURE_KEY, fromScheduleitems.reducer),
    EffectsModule.forFeature([ScheduleitemsEffects])
  ],
  declarations: [ScheduleItemsComponent, ScheduleItemsListComponent],
  providers: [ScheduleitemsFacade]
})
export class ScheduleItemsModule {
  static forRoot(config: ScheduleItemConfig): ModuleWithProviders {
    return {
      ngModule: ScheduleItemsModule,
      providers: [{ provide: ScheduleItemConfig, useValue: config }]
    };
  }
}