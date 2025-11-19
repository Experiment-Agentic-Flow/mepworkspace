import { TestBed } from "@angular/core/testing";
import { Store } from "@ngrx/store";
import { EMPTY, ReplaySubject } from "rxjs";
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MepChatBotFacade } from "./mep-chat-bot.facade";
import { InitializeSession } from "./mep-chat-bot.actions";
import { mepChatBotQuery } from "./mep-chat-bot.selectors";
import { provideMockActions } from '@ngrx/effects/testing';
import * as MepChatBotActions from "./mep-chat-bot.actions";

describe('MepChatBotFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    const storeStub = {
      select: () => EMPTY,
      selectSignal: () => '',
      dispatch: () => {},
    } as any;
    
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [MepChatBotFacade, { provide: Store, useValue: storeStub }, provideMockActions(() => actions$)],
    });
  });

  it(`should dispatch 'openChatBot' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(MepChatBotFacade);
    component.openChatBot();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new MepChatBotActions.OpenChatBot());
  });

  it(`should dispatch 'closeChatBot' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(MepChatBotFacade);
    component.closeChatBot();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new MepChatBotActions.CloseChatBot());
  });

  it(`should dispatch 'sessionStarted' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(MepChatBotFacade);
    component.sessionStarted();
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new MepChatBotActions.SessionStarted());
  });

  it(`should dispatch 'initializeSession' action`, () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeStub, 'dispatch');

    const component = TestBed.inject(MepChatBotFacade);
    component.initializeSession('agentName');
    getTestScheduler().flush();

    expect(dispatchSpy).toHaveBeenCalledWith(new InitializeSession('agentName'));
  });

  it('should provide the isChatBotOpen value from the stored session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === mepChatBotQuery.getIsChatBotOpen ? hot('a', { a: true }) : hot('-')
      );

    const component = TestBed.inject(MepChatBotFacade);
    expect(component.isChatBotOpen$).toBeObservable(hot('a', { a: true }));
  });

  it('should provide the sessionResponse object from the stored session', () => {
    const storeStub = TestBed.inject(Store);
    jest
      .spyOn(storeStub, 'select')
      .mockImplementation((selector: any) =>
        selector === mepChatBotQuery.getSessionResponse ? hot('a', { a: 'session response' }) : hot('-')
      );

    const component = TestBed.inject(MepChatBotFacade);
    expect(component.sessionResponse$).toBeObservable(hot('a', { a: 'session response' }));
  });

  it('should capture session started action', () => {
    const subject = TestBed.inject(MepChatBotFacade);
    const emits = [];
    subject.isSessionStarted$.subscribe((started) => emits.push(started));

    actions$.next(new MepChatBotActions.SessionStarted());

    expect(emits[0]).toEqual(new MepChatBotActions.SessionStarted());
  });

  it('should capture initialize session failure action', () => {
    const subject = TestBed.inject(MepChatBotFacade);
    const emits = [];
    subject.isInitializeSessionFailure$.subscribe((failure) => emits.push(failure));

    actions$.next(new MepChatBotActions.InitializeSessionFailure({ error: 'error' }));
      
    expect(emits[0]).toEqual(new MepChatBotActions.InitializeSessionFailure({ error: 'error' }));
  });
});