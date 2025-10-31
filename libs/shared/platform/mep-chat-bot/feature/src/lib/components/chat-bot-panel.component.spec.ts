import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatBotPanelComponent } from './chat-bot-panel.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ChatBotApiService, SessionResponse } from '@hcworkspace/shared-platform-mep-chat-bot-data-access';
import { EMPTY, of, Subject, throwError } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';

describe('ChatBotPanelComponent', () => {
  let component: ChatBotPanelComponent;
  let fixture: ComponentFixture<ChatBotPanelComponent>;

  const toastServiceStub = {
    error: jest.fn()
  } as Partial<MepToastService>;

  const chatBotApiServiceStub = { 
    initializeSession: jest.fn(),
    agentName: 'test-agent',
    isInitializeSessionFailure$: EMPTY,
    userEmail$: EMPTY,
    userName$: EMPTY,
    sessionResponse$: EMPTY
  } as Partial<ChatBotApiService>;

  const translocoServiceStub = {
    translate: jest.fn((key) => key)
  } as Partial<TranslocoService>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChatBotPanelComponent],
      providers: [
        { provide: MepToastService, useValue: toastServiceStub },
        { provide: ChatBotApiService, useValue: chatBotApiServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ChatBotPanelComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('openPanel', () => {
    it('should open panel and call initializeSession', () => {
      const spy = jest.spyOn(component as any, 'setPanelBusy');

      component.openPanel();

      expect(component.isPanelOpen).toBe(true);
      expect(spy).toHaveBeenCalledWith(true);
      expect(chatBotApiServiceStub.initializeSession).toHaveBeenCalledWith('test-agent');
    });

    it('should handle session failure', () => {
      const failure$ = new Subject<void>();
      (chatBotApiServiceStub.isInitializeSessionFailure$ as any) = failure$;

      const handleErrorSpy = jest.spyOn(component as any, 'handleError');

      component.openPanel();
      failure$.next();

      expect(handleErrorSpy).toHaveBeenCalled();
    });

    it('should call createDirectLine when all values are truthy', () => {
      const mockSessionResponse = { token: 'abc123', conversationId: 'test', expiresIn: 1 } as SessionResponse;
      
      chatBotApiServiceStub.userEmail$ = of('test@test.com');
      chatBotApiServiceStub.userName$ = of('Tester');
      chatBotApiServiceStub.sessionResponse$ = of(mockSessionResponse);

      const createDirectLineSpy = jest.spyOn(component as any, 'createDirectLine');

      component.openPanel();

      expect(createDirectLineSpy).toHaveBeenCalledWith(
        'test@test.com',
        'Tester',
        mockSessionResponse
      );
    });

    it('should call handleError if combineLatest emits error', () => {
      const mockSessionResponse = { token: 'abc123', conversationId: 'test', expiresIn: 1 } as SessionResponse;
    
      chatBotApiServiceStub.userEmail$ = throwError(() => new Error('test error'));
      chatBotApiServiceStub.userName$ = of('Tester');
      chatBotApiServiceStub.sessionResponse$ = of(mockSessionResponse);

      const handleErrorSpy = jest.spyOn(component as any, 'handleError');

      component.openPanel();

      expect(handleErrorSpy).toHaveBeenCalled();
    });
  });

  describe('onPanelCloseClicked', () => {
    it('should close panel and unsubscribe', () => {
      const sub = new Subject<any>();
      component['combineLatestSubscription'] = sub.subscribe();

      component.onPanelCloseClicked();

      expect(component.isPanelOpen).toBe(false);
      expect(component['combineLatestSubscription'].closed).toBe(true);
      expect(component['directLine']).toBeUndefined();
    });
  });

  describe('createDirectLine', () => {
    it('should create directLine and subscribe to connectionStatus$', () => {
      window.WebChat = {
        createDirectLine: jest.fn(() => ({
          connectionStatus$: of(2), // DirectLineStatus.Online
          postActivity: jest.fn(() => of({}))
        })),
        renderWebChat: jest.fn()
      };

      const email = 'test@test.com';
      const name = 'Tester';
      const session = { token: 'abc123' };

      component['createDirectLine'](email, name, session);

      expect(window.WebChat.createDirectLine).toHaveBeenCalledWith({ token: 'abc123' });
      expect(component['directLine']).toBeDefined();
    });

    it('should call handleError if connectionStatus$ errors', () => {
      const error = new Error('connection failed');
      const postSpy = jest.fn();
        
      window.WebChat = {
        createDirectLine: jest.fn(() => ({
          connectionStatus$: throwError(() => error),
          postActivity: postSpy
        })),
        renderWebChat: jest.fn()
      };
    
      const handleErrorSpy = jest.spyOn(component as any, 'handleError');
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
      component['createDirectLine']('test@test.com', 'Tester', { token: 'abc123' });
    
      expect(consoleSpy).toHaveBeenCalledWith('DirectLine connection error:', error);
      expect(handleErrorSpy).toHaveBeenCalled();
    
      consoleSpy.mockRestore();
    });
  });

  describe('handleConnectionStatus', () => {
    it('should post startConversation if online', () => {
      const postSpy = jest.fn(() => of({}));
      const directLine = { postActivity: postSpy };
      component['setPanelBusy'] = jest.fn();

      component['handleConnectionStatus'](2, directLine, 'a@b.com', 'Tester'); // 2 = Online

      expect(postSpy).toHaveBeenCalledWith({
        type: 'event',
        name: 'startConversation',
        locale: 'en',
        localTimezone: expect.any(String),
        value: { userName: 'Tester', email: 'a@b.com' }
      });
    });

    it('should call handleError if postActivity errors', () => {
      const error = new Error('postActivity failed');

      const directLineMock = {
        postActivity: jest.fn(() => throwError(() => error))
      };
    
      const handleErrorSpy = jest.spyOn(component as any, 'handleError');
      const setPanelBusySpy = jest.spyOn(component as any, 'setPanelBusy');
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
      component['handleConnectionStatus'](2, directLineMock, 'test@test.com', 'Tester');
    
      expect(directLineMock.postActivity).toHaveBeenCalledWith({
        type: 'event',
        name: 'startConversation',
        locale: 'en',
        localTimezone: expect.any(String),
        value: { userName: 'Tester', email: 'test@test.com' }
      });
    
      expect(consoleSpy).toHaveBeenCalledWith('Error posting startConversation event:', error);
      expect(handleErrorSpy).toHaveBeenCalled();
    
      consoleSpy.mockRestore();
    });
  });

  describe('renderWebChat', () => {
    it('should warn if container not found', () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      document.getElementById = jest.fn(() => null);

      component['renderWebChat']({});

      expect(warnSpy).toHaveBeenCalledWith('WebChat container not found');
      warnSpy.mockRestore();
    });

    it('should call WebChat.renderWebChat if container exists', () => {
      const div = document.createElement('div');
      div.id = 'webchat';
      document.getElementById = jest.fn(() => div);

      window.WebChat = { renderWebChat: jest.fn() };

      component['renderWebChat']({});

      expect(window.WebChat.renderWebChat).toHaveBeenCalled();
    });
  });

  describe('handleError', () => {
    it('should close panel, set busy false and show toast', () => {
      component.isPanelOpen = true;
      component.isPanelBusy$ = of(true);

      component['handleError']();

      expect(component.isPanelOpen).toBe(false);
      component.isPanelBusy$.subscribe((v) => expect(v).toBe(false));
      expect(toastServiceStub.error).toHaveBeenCalledWith('chatBot.errorMessage');
    });
  });

  describe('setPanelBusy', () => {
    it('should update isPanelBusy$', (done) => {
      component['setPanelBusy'](true);
      component.isPanelBusy$.subscribe((v) => {
        expect(v).toBe(true);
        done();
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should complete unsubscribe$', () => {
      const spy = jest.spyOn(component['unsubscribe$'], 'complete');
      component.ngOnDestroy();
      expect(spy).toHaveBeenCalled();
    });
  });
});