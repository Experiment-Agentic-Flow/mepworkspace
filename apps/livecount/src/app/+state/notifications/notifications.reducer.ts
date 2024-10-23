import { ActionReducerMap } from '@ngrx/store';
import { signalrReducer } from 'ngrx-signalr';

export interface NotificationState {
  notification: any;
}

export const notificationReducer: ActionReducerMap<NotificationState> = {
  notification: signalrReducer,
};
