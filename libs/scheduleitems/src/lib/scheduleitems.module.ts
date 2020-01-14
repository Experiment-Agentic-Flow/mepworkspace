import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { ScheduleItemsComponent } from './containers/scheduleitems/scheduleitems.component';
import { TranslocoModule } from '@ngneat/transloco';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ScheduleItemsListComponent } from './components/scheduleitems-list/scheduleitems-list.component';
import { DxDataGridModule, DxButtonModule, DxSelectBoxModule } from 'devextreme-angular';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ScheduleItemsResolver } from './services/schedule-items.resolver';
import { ScheduleItemsFacade } from './+state/schedule-items/schedule-items.facade';
import { ScheduleItemEffects } from './+state/schedule-items/schedule-items.effects';
import { SCHEDULEITEMS_FEATURE_KEY, scheduleItemsReducer } from './+state/schedule-items/schedule-items.reducer';

export const scheduleItemsRoutes: Route[] = [
  { path: '', component: ScheduleItemsComponent, canActivate: [MepAuthGuard], 
    resolve: [ScheduleItemsResolver] 
  }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    UtilsCommonModule,
    DxButtonModule,
    DxDataGridModule,
    DxSelectBoxModule,
    StoreModule.forFeature(SCHEDULEITEMS_FEATURE_KEY, scheduleItemsReducer),
    EffectsModule.forFeature([ScheduleItemEffects])
  ],
  declarations: [ScheduleItemsComponent, ScheduleItemsListComponent],
  providers: [ScheduleItemsFacade, ScheduleItemsResolver]
})
export class ScheduleItemsModule {}
