import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { NO_ERRORS_SCHEMA, signal, provideZoneChangeDetection } from '@angular/core';
import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';
import { EMPTY, Observable } from 'rxjs';
import { MockService } from 'ng-mocks';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { SessionToken } from 'libs/shared/platform/mep-authenticate/data-access/src/lib/models/session-token.model';

describe('AppComponent', () => {
  let mockStateService: { agentName: jest.Mock };
  beforeEach(async () => {
     mockStateService = {
      agentName: jest.fn()
    };
    await TestBed.configureTestingModule({
      imports: [],
      declarations: [],
      schemas: [],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have title as 'ai-support-assistant-app'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('ai-support-assistant-app');
  });

});

