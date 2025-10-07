import { NgModule } from '@angular/core';
import { SignalREffects } from '@hcworkspace/livecount/signalr/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { NotificationEffects } from './+state/notifications.effects';
import { notificationReducer } from './+state/notifications.reducer';
import { notificationReducerKey } from './+state/notifications.selectors';

@NgModule({
  imports: [
    StoreModule.forFeature(notificationReducerKey, notificationReducer),
    EffectsModule.forFeature([SignalREffects, NotificationEffects]),
  ],
})
export class LiveCountNotificationsDataAccessModule {}
