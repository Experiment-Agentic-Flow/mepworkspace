import { createAction, props } from '@ngrx/store';
import { ReceivedLiveCountMessage, SentLiveCountMessage } from './models/livecount-messages';

export const sendMessage = createAction('[LC Message] Send Message', props<{ message: SentLiveCountMessage }>());

export const receivedMessage = createAction('[LC Message] Received Message', props<ReceivedLiveCountMessage>());

export const ready = createAction('[LC Message] Ready');
