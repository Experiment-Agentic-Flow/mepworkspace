import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationCardComponent } from './components/mep-notification-card/notification-card.component';

@NgModule({
  imports: [CommonModule],
  declarations: [NotificationCardComponent],
  exports: [NotificationCardComponent],
})
export class SharedUserInterfaceMepNotificationCardModule {}
