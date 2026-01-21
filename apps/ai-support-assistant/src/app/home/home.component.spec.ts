import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HomeComponent } from './home.component';
import { LoginOrchestrationStateService } from '../module-services/login-ochestration-state.service';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let mockStateService: { agentName: jest.Mock };

  beforeEach(async () => {
    mockStateService = { agentName: jest.fn() };
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        {
          provide: LoginOrchestrationStateService,
          useValue: mockStateService,
        },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    mockStateService.agentName.mockReturnValue('test-agent');
    expect(component).toBeTruthy();
  });

  it('should set appAgentName and isReady to true if agentName exists', () => {
    mockStateService.agentName.mockReturnValue('test-agent');
    const fixture = TestBed.createComponent(HomeComponent);
    const app = fixture.componentInstance;
    app.ngOnInit();
    expect(app.appAgentName()).toBe('test-agent');
    expect(app.isReady()).toBe(true);
  });

  it('should not set appAgentName or isReady if agentName is falsy', () => {
    mockStateService.agentName.mockReturnValue('');
    const fixture = TestBed.createComponent(HomeComponent);
    const app = fixture.componentInstance;
    app.ngOnInit();
    expect(app.appAgentName()).toBe('');
    expect(app.isReady()).toBe(false);
  });
});
