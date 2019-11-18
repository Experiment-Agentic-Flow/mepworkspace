import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Route } from '@angular/router';
import { MepAuthGuard } from '@hcworkspace/mepauthenticate';
import { ScheduleItemsComponent } from './containers/scheduleitems/scheduleitems.component';

export const scheduleItemsRoutes: Route[] = [
  { path: '', component: ScheduleItemsComponent, canActivate: [MepAuthGuard] }
];

@NgModule({
  imports: [
    CommonModule,
  ],
  declarations: [
    ScheduleItemsComponent
  ]  
})
export class ScheduleItemsModule {
}