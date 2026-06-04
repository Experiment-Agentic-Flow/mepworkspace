import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HomeComponent } from './home.component';
import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let mockChatBotApi: { agentName: string };

  beforeEach(async () => {
    mockChatBotApi = { agentName: '' };
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        {
          provide: ChatBotApi,
          useValue: mockChatBotApi,
        },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    mockChatBotApi.agentName = 'test-agent';
    expect(component).toBeTruthy();
  });

  it('should set appAgentName and isReady to true if agentName exists', () => {
    mockChatBotApi.agentName = 'test-agent';
    const fixture = TestBed.createComponent(HomeComponent);
    const app = fixture.componentInstance;
    app.ngOnInit();
    expect(app.appAgentName()).toBe('test-agent');
    expect(app.isReady()).toBe(true);
  });

  it('should not set appAgentName or isReady if agentName is falsy', () => {
    mockChatBotApi.agentName = '';
    const fixture = TestBed.createComponent(HomeComponent);
    const app = fixture.componentInstance;
    app.ngOnInit();
    expect(app.appAgentName()).toBe('');
    expect(app.isReady()).toBe(false);
  });
});
