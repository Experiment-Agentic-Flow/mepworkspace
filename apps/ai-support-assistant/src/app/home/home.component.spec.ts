import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HomeComponent } from './home.component';
import { AgentNameService } from '../module-services/agent-name.service';
import { MockModule } from 'ng-mocks';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let agentNameService: AgentNameService;

  beforeEach(async () => {
    TestBed.overrideComponent(HomeComponent, {
      remove: {
        imports: [SharedMepChatBotFeatureModule],
      },
      add: {
        imports: [MockModule(SharedMepChatBotFeatureModule)],
      },
    });

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        AgentNameService,
        provideZoneChangeDetection()
      ],
    }).compileComponents();
    agentNameService = TestBed.inject(AgentNameService);
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    agentNameService.agentName.set('test-agent');
    expect(component).toBeTruthy();
  });

  it('should set appAgentName and isReady to true if agentName exists', () => {
    agentNameService.agentName.set('test-agent');

    fixture.detectChanges();

    expect(component.appAgentName()).toBe('test-agent');
    expect(component.isReady()).toBe(true);
  });

  it('should not set appAgentName or isReady if agentName is falsy', () => {
    agentNameService.agentName.set('');

    fixture.detectChanges();

    expect(component.appAgentName()).toBe('');
    expect(component.isReady()).toBe(false);
  });
});
