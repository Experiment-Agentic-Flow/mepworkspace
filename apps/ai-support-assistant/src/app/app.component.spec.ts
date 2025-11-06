import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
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
        //{
        //   provide: ChatBotApi,
        //   useFactory: () =>
        //     MockService(ChatBotApi,  {
        //       isChatBotOpen$: EMPTY,
        //       isSessionStarted$: EMPTY,
        //     }),
        // },
         {
            provide: LoginOrchestrationStateService, 
            useValue: mockStateService 
        },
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

 it('should set appAgentName and isReady to true if agentName exists', () => {
   mockStateService.agentName.mockReturnValue('test-agent');
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    app.ngOnInit();
    expect(app.appAgentName()).toBe('test-agent');
    expect(app.isReady()).toBe(true);
  });

  it('should not set appAgentName or isReady if agentName is falsy', () => {
    mockStateService.agentName.mockReturnValue('');
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    app.ngOnInit();
    expect(app.appAgentName()).toBe('');
    expect(app.isReady()).toBe(false);
  });
});

