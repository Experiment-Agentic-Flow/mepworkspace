import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MEPCellNotificationDirective } from './components/mep-grid/templates/mep-cell-notification.directive';

@NgModule({
  imports: [CommonModule, ],
  declarations: [
    MEPCellNotificationDirective,
  ],
  exports: [
    MEPCellNotificationDirective
  ],
  providers: [ ],
})
export class SharedEstimatingUserInterfaceNotificationsModule { }
