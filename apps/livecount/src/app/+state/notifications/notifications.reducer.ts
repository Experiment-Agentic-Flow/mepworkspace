import { signalrReducer } from '@hcworkspace/livecount/signalr/data-access';
import { ActionReducerMap } from '@ngrx/store';

export interface NotificationState {
  notification: any;
}

export const notificationReducer: ActionReducerMap<NotificationState> = {
  notification: signalrReducer,
};
