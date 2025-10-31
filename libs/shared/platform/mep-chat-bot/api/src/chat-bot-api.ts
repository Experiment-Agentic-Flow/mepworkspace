import { Observable } from 'rxjs';
import { SessionResponse } from '../../data-access/src/lib/models/session-response.model';
/**
 * `ChatBotApi` defines mep chat bot state that is part of the libraries public interface
 */
export abstract class ChatBotApi {
    abstract agentName: string;
    abstract userEmail$: Observable<string>;
    abstract userName$: Observable<string>;
    abstract sessionResponse$: Observable<SessionResponse>;
    abstract isInitializeSessionFailure$: Observable<void>;

    abstract initializeSession(agentName: string): void;
}