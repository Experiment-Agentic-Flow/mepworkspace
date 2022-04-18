import { createAction, props } from '@ngrx/store';
import { ReceivedNotificationMessage, SentNotificationMessage } from './models/notification-message';

export const sendMessage = createAction('[LC Notifications] Send Message', props<SentNotificationMessage>());

export const receivedMessage = createAction(
  '[LC Notifications] Received Message',
  props<ReceivedNotificationMessage>()
);
