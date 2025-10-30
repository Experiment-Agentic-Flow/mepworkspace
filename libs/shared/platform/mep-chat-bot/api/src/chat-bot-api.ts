import { Observable } from 'rxjs';
import { SessionResponse } from '../../data-access/src/lib/models/session-response.model';
/**
 * `ChatBotApi` defines mep chat bot state that is part of the libraries public interface
 */
export abstract class ChatBotApi {
    abstract sessionResponse$: Observable<SessionResponse>;

    abstract initializeChatBotSession(agentName: string): void;
}