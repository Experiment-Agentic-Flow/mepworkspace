import { NgModule } from '@angular/core';
import { SignalREffects } from '@hcworkspace/livecount/signalr/data-access';
import { EffectsModule } from '@ngrx/effects';
import { NotificationEffects } from './+state/notifications.effects';

@NgModule({
  imports: [EffectsModule.forFeature([SignalREffects, NotificationEffects])],
})
export class LiveCountNotificationsDataAccessModule {}
