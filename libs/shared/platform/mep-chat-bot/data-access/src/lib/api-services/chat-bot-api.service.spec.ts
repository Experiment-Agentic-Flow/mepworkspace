import { TestBed } from '@angular/core/testing';
import { ChatBotApiService } from './chat-bot-api.service';
import { MepChatBotFacade } from '../+state/mep-chat-bot.facade';
import { Store } from '@ngrx/store';
import { mepChatBotQuery } from '../+state/mep-chat-bot.selectors';
import { of, ReplaySubject } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import * as MepChatBotActions from "../+state/mep-chat-bot.actions";

describe('ChatBotApiService', () => {
  let service: ChatBotApiService;
  let actions$: ReplaySubject<any>;
  let mockChatBotFacade: Partial<MepChatBotFacade>;
  let mockAuthenticationFacade: Partial<MepAuthenticateFacade>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    mockChatBotFacade = {
      sessionResponse$: of(undefined),
      initializeSession: jest.fn()
    };

    mockAuthenticationFacade = {
      userName$: of('mockUser'),
      userEmail$: of('mockEmail')
    }

    const storeStub = {
      select: jest.fn().mockImplementation((selector: any) => {
        if (selector === mepChatBotQuery.getSessionResponse) {
          return of('mock session response');
        }
        return of(null);
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        ChatBotApiService,
        provideMockActions(() => actions$),
        { provide: Store, useValue: storeStub },
        { provide: MepChatBotFacade, useValue: mockChatBotFacade },
        { provide: MepAuthenticateFacade, useValue: mockAuthenticationFacade }
      ]
    });

    service = TestBed.inject(ChatBotApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Observable properties', () => {
    it('should expose userName$ from facade', (done) => {
      service.userName$.subscribe((value) => {
        expect(value).toBe('mockUser');
        done();
      });
    });

    it('should expose userEmail$ from facade', (done) => {
      service.userEmail$.subscribe((value) => {
        expect(value).toBe('mockEmail');
        done();
      });
    });

    it('should expose sessionResponse$ from store', (done) => {
      service.sessionResponse$.subscribe((value) => {
        expect(value).toBe('mock session response');
        done();
      });
    });

    it('should emit InitializeSessionFailure action', (done) => {
      const action = new MepChatBotActions.InitializeSessionFailure({ error: 'error' });
      actions$.next(action);

      service.isInitializeSessionFailure$.subscribe((value) => {
        expect(value).toEqual(action);
        done();
      });
    });
  });

  describe('initializeSession', () => {
    it('should call initializeSession on the facade with the provided agentName', () => {
      service.initializeSession('TestAgent');

      expect(mockChatBotFacade.initializeSession).toHaveBeenCalledTimes(1);
      expect(mockChatBotFacade.initializeSession).toHaveBeenCalledWith('TestAgent');
    });
  });
});