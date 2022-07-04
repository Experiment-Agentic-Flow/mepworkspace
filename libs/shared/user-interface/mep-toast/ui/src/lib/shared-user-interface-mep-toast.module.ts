import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastNotificationComponent } from './components/toast-notification/toast-notification.component';

@NgModule({
  imports: [CommonModule],
  declarations: [ToastNotificationComponent],
  exports: [ToastNotificationComponent],
})
export class SharedUserInterfaceMepToastUIModule {}
