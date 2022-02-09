import { createAction, props } from '@ngrx/store';
import { NotificationMessage } from './models/notification-message';

export const sendMessage = createAction('[LC Notifications] Send Message', props<NotificationMessage>());

export const receivedMessage = createAction('[LC Notifications] Received Message', props<NotificationMessage>());
