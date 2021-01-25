import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { ScheduleItemsComponent } from './containers/schedule-items/schedule-items.component';
import { TranslocoModule } from '@ngneat/transloco';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ScheduleItemsListComponent } from './components/schedule-items-list/schedule-items-list.component';
import { DxDataGridModule, DxButtonModule, DxSelectBoxModule } from 'devextreme-angular';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ScheduleItemsFacade } from './+state/schedule-items/schedule-items.facade';
import { ScheduleItemsEffects } from './+state/schedule-items/schedule-items.effects';
import { SCHEDULEITEMS_FEATURE_KEY, scheduleItemsReducer } from './+state/schedule-items/schedule-items.reducer';
import { ScheduleItemsService } from './services/schedule-items.service';
import { ScheduleItemsConfig } from './config/schedule-items.config';
import { ScheduleItemsResolverService } from './services/schedule-items-resolver.service';
import { RouterModule } from '@angular/router';
import { MepAuthenticateGuard } from '@hcworkspace/shared/mep-authenticate/data-access';

export const scheduleItemsRoutes: Route[] = [
  { 
    path: '', component: ScheduleItemsComponent, canActivate: [MepAuthenticateGuard], resolve: [ScheduleItemsResolverService]
  }
];

@NgModule({
  imports: [
    RouterModule,
    CommonModule,
    TranslocoModule,
    UtilsCommonModule,
    DxButtonModule,
    DxDataGridModule,
    DxSelectBoxModule,
    StoreModule.forFeature(SCHEDULEITEMS_FEATURE_KEY, scheduleItemsReducer),
    EffectsModule.forFeature([ScheduleItemsEffects])
  ],
  declarations: [ScheduleItemsComponent, ScheduleItemsListComponent],
  providers: [ScheduleItemsFacade, ScheduleItemsService, ScheduleItemsResolverService]
})
export class ScheduleItemsModule {
  static forRoot(config: ScheduleItemsConfig): ModuleWithProviders<ScheduleItemsModule> {
    return {
      ngModule: ScheduleItemsModule,
      providers: [{ provide: ScheduleItemsConfig, useValue: config }]
    };
  }
}