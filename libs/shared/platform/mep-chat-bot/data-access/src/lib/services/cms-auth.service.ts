import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MepChatBotDataAccessConfig } from '../config/mep-chat-bot-data-access.config';
import { SessionResponse } from '../models/session-response.model';

@Injectable({
  providedIn: 'root',
})
export class CmsAuthService {
  public cmsAuthUrl: string;
  public agentName: string;

  constructor(
    @Inject(MepChatBotDataAccessConfig) private env: MepChatBotDataAccessConfig,
    private httpClient: HttpClient
  ) {
    this.cmsAuthUrl = env.cmsAuthUrl;
    this.agentName = env.agentName;
  }

  initializeSession(agentName: string): Observable<SessionResponse> {
    return this.httpClient.post<SessionResponse>(`${this.cmsAuthUrl}/v1/tokens`, { agentName });
  }

  refreshSession(token: string): Observable<SessionResponse> {
    return this.httpClient.post<SessionResponse>(`${this.cmsAuthUrl}/v1/tokens/refresh`, { token });
  }
}
