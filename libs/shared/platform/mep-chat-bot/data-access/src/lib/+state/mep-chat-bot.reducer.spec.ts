import { SessionResponse } from "../models/session-response.model";
import { mepChatBotInitialState, mepChatBotReducer, MepChatBotState } from "./mep-chat-bot.reducer";
import { InitializeSessionFailure, InitializeSessionSuccess, RefreshSessionFailure, RefreshSessionSuccess } from "./mep-chat-bot.actions";

describe('MepChatBotReducer', () => {
  let mockSessionResponse = {
    conversationId: 'conv123',
    expiresIn: 3600,
    token: 'token-test'
  } as SessionResponse;

  class FakeState implements MepChatBotState {
    sessionResponse: SessionResponse | undefined;
  }

  beforeEach(() => {});

  it('should return init state', () => {
    const action = {} as any;
    const newState = mepChatBotReducer(undefined, action);

    expect(newState).toEqual(mepChatBotInitialState);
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