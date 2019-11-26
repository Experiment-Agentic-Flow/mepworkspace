import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { ScheduleItemsComponent } from './containers/scheduleitems/scheduleitems.component';
import { TranslocoModule } from '@ngneat/transloco';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { ScheduleItemsListComponent } from './components/scheduleitems-list/scheduleitems-list.component';
import { DxDataGridModule, DxButtonModule } from 'devextreme-angular';

export const scheduleItemsRoutes: Route[] = [
  { path: '', component: ScheduleItemsComponent, canActivate: [MepAuthGuard] }
];

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    UtilsCommonModule,
    DxButtonModule,
    DxDataGridModule
  ],
  declarations: [
    ScheduleItemsComponent,
    ScheduleItemsListComponent
  ]  
})
export class ScheduleItemsModule {
}