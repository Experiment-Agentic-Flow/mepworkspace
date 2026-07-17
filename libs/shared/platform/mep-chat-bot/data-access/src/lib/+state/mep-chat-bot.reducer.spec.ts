import { SessionResponse } from '../models/session-response.model';
import { mepChatBotInitialState, mepChatBotReducer, MepChatBotState } from './mep-chat-bot.reducer';
import {
  CloseChatBot,
  InitializeSessionFailure,
  InitializeSessionSuccess,
  OpenChatBot,
  RefreshSessionFailure,
  RefreshSessionSuccess,
} from './mep-chat-bot.actions';

describe('MepChatBotReducer', () => {
  let mockSessionResponse = {
    conversationId: 'conv123',
    expiresIn: 3600,
    token: 'token-test',
  } as SessionResponse;

  class FakeState implements MepChatBotState {
    isChatBotOpen: boolean;
    sessionResponse: SessionResponse | undefined;
  }

  beforeEach(() => {});

  it('should return init state', () => {
    const action = {} as any;
    const newState = mepChatBotReducer(undefined, action);

    expect(newState).toEqual(mepChatBotInitialState);
    expect(newState.sessionResponse).toBeNull();
    expect(newState.isChatBotOpen).toBeFalsy();
  });

  it('should set the isChatBotOpen to true in state if the OpenChatBot action is dispatched', () => {
    const initial = mepChatBotInitialState;
    const action = new OpenChatBot();
    const newState = mepChatBotReducer(initial, action);

    expect(newState.isChatBotOpen).toBeTruthy();
  });

  it('should clear the isChatBotOpen to false in state if the CloseChatBot action is dispatched', () => {
    const fake = new FakeState();
    fake.sessionResponse = mockSessionResponse;

    const action = new CloseChatBot();
    const newState = mepChatBotReducer(fake, action);

    expect(newState.isChatBotOpen).toBeFalsy();
  });

  it('should set the sessionResponse object in state if the InitializeSessionSuccess action is dispatched', () => {
    const initial = mepChatBotInitialState;
    const action = new InitializeSessionSuccess(mockSessionResponse);
    const newState = mepChatBotReducer(initial, action);

    expect(newState.sessionResponse).toEqual(mockSessionResponse);
  });

  it('should clear the sessionResponse object in state if the InitializeSessionFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.sessionResponse = mockSessionResponse;

    const action = new InitializeSessionFailure(null);
    const newState = mepChatBotReducer(fake, action);

    expect(newState.sessionResponse).toEqual(null);
  });

  it('should set the sessionResponse object in state if the RefreshSessionSuccess action is dispatched', () => {
    const initial = mepChatBotInitialState;
    const action = new RefreshSessionSuccess(mockSessionResponse);
    const newState = mepChatBotReducer(initial, action);

    expect(newState.sessionResponse).toEqual(mockSessionResponse);
  });

  it('should clear the sessionResponse object in state if the RefreshSessionFailure action is dispatched', () => {
    const fake = new FakeState();
    fake.sessionResponse = mockSessionResponse;

    const action = new RefreshSessionFailure(null);
    const newState = mepChatBotReducer(fake, action);

    expect(newState.sessionResponse).toEqual(null);
  });
});
