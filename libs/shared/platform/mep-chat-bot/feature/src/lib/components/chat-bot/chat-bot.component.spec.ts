import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ChatBotComponent } from './chat-bot.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SessionResponse } from '@hcworkspace/shared-platform-mep-chat-bot-data-access';
import { EMPTY, of, Subject, throwError } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('ChatBotComponent', () => {
  let component: ChatBotComponent;
  let fixture: ComponentFixture<ChatBotComponent>;

  const toastServiceStub = {
    error: jest.fn()
  } as Partial<MepToastService>;

  const chatBotApiStub = {
    closeChatBot: jest.fn(),
    initializeSession: jest.fn(),
    sessionStarted: jest.fn(),
    agentName: 'test-agent',
    isInitializeSessionFailure$: EMPTY,
    userEmail$: EMPTY,
    userName$: EMPTY,
    sessionResponse$: EMPTY
  } as Partial<ChatBotApi>;

  const translocoServiceStub = {
    translate: jest.fn((key) => key)
  } as Partial<TranslocoService>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUserInterfaceMepSpinnerModule],
      declarations: [ChatBotComponent],
      providers: [
        { provide: MepToastService, useValue: toastServiceStub },
        { provide: ChatBotApi, useValue: chatBotApiStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ChatBotComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('spinner visibility delay', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should not emit true when loading finishes before 1 second', () => {
      const emissions: boolean[] = [];
      const sub = component.isSpinnerVisible$.subscribe((value) => emissions.push(value));

      component['setPanelBusy'](true);
      jest.advanceTimersByTime(500);
      component['setPanelBusy'](false);
      jest.advanceTimersByTime(1000);

      expect(emissions).not.toContain(true);
      sub.unsubscribe();
    });

    it('should emit true when loading lasts longer than 1 second', () => {
      const emissions: boolean[] = [];
      const sub = component.isSpinnerVisible$.subscribe((value) => emissions.push(value));

      component['setPanelBusy'](true);
      jest.advanceTimersByTime(1001);

      expect(emissions).toContain(true);
      sub.unsubscribe();
    });
  });

  describe('initializeSession', () => {
    it('should call initializeSession when component was initialized', () => {
      component.ngOnInit();

      expect(chatBotApiStub.initializeSession).toHaveBeenCalledWith('test-agent');
    });

    it('should handle session failure', () => {
      const failure$ = new Subject<void>();
      (chatBotApiStub.isInitializeSessionFailure$ as any) = failure$;

      const handleErrorSpy = jest.spyOn(component as any, 'handleError');
      component.ngOnInit();

      failure$.next();

      expect(handleErrorSpy).toHaveBeenCalled();
    });

    it('should call createDirectLine when all values are truthy', () => {
      const mockSessionResponse = { token: 'abc123', conversationId: 'test', expiresIn: 1 } as SessionResponse;

      chatBotApiStub.userEmail$ = of('test@test.com');
      chatBotApiStub.userName$ = of('Tester');
      chatBotApiStub.sessionResponse$ = of(mockSessionResponse);

      const createDirectLineSpy = jest.spyOn(component as any, 'createDirectLine');

      component.ngOnInit();

      expect(createDirectLineSpy).toHaveBeenCalledWith(
        'test@test.com',
        'Tester',
        mockSessionResponse
      );
    });

    it('should call handleError if combineLatest emits error', () => {
      const mockSessionResponse = { token: 'abc123', conversationId: 'test', expiresIn: 1 } as SessionResponse;

      chatBotApiStub.userEmail$ = throwError(() => new Error('test error'));
      chatBotApiStub.userName$ = of('Tester');
      chatBotApiStub.sessionResponse$ = of(mockSessionResponse);

      const handleErrorSpy = jest.spyOn(component as any, 'handleError');
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      component.ngOnInit();

      expect(handleErrorSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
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
      fixture.componentRef.setInput('applicationName', 'TestApp');
      component['setPanelBusy'] = jest.fn();

      component['handleConnectionStatus'](2, directLine, 'a@b.com', 'Tester'); // 2 = Online

      expect(postSpy).toHaveBeenCalledWith({
        type: 'event',
        name: 'startConversation',
        locale: 'en',
        localTimezone: expect.any(String),
        value: { userName: 'Tester', email: 'a@b.com', product: 'TestApp' }
      });
    });

    it('should call handleError if postActivity errors', () => {
      const error = new Error('postActivity failed');

      const directLineMock = {
        postActivity: jest.fn(() => throwError(() => error))
      };
      fixture.componentRef.setInput('applicationName', 'TestApp');

      const handleErrorSpy = jest.spyOn(component as any, 'handleError');
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      component['handleConnectionStatus'](2, directLineMock, 'test@test.com', 'Tester');

      expect(directLineMock.postActivity).toHaveBeenCalledWith({
        type: 'event',
        name: 'startConversation',
        locale: 'en',
        localTimezone: expect.any(String),
        value: { userName: 'Tester', email: 'test@test.com', product: 'TestApp' }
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
    it('should call closeChatBot action and show error toast message', () => {
      const chatBotApi = TestBed.inject(ChatBotApi);
      const closeChatBotSpy = jest.spyOn(chatBotApi, 'closeChatBot');

      component['handleError']();

      expect(closeChatBotSpy).toHaveBeenCalled();
      expect(toastServiceStub.error).toHaveBeenCalledWith('chatBot.errorMessage');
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
