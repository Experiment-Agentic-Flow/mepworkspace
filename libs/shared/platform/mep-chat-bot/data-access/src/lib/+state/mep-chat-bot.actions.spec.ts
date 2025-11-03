import * as MepChatBotActions from "./mep-chat-bot.actions";

describe('Mep Chat Bot Actions', () => {
  it('should return open chat bot action', () => {
    const action = new MepChatBotActions.OpenChatBot();
    expect(action.type).toEqual('[ChatBot] Open');
  });

  it('should return close chat bot action', () => {
    const action = new MepChatBotActions.CloseChatBot();
    expect(action.type).toEqual('[ChatBot] Close');
  });

  it('should return initialize session action', () => {
    const action = new MepChatBotActions.InitializeSession(undefined);
    expect(action.type).toEqual('[ChatBot] Initialize Session');
  });

  it('should return initialize session success action', () => {
    const action = new MepChatBotActions.InitializeSessionSuccess(undefined);
    expect(action.type).toEqual('[ChatBot] Initialize Session Success');
  });

   it('should return initialize session failure action', () => {
    const action = new MepChatBotActions.InitializeSessionFailure(undefined);
    expect(action.type).toEqual('[ChatBot] Initialize Session Failure');
  });

   it('should return session started action', () => {
    const action = new MepChatBotActions.SessionStarted();
    expect(action.type).toEqual('[ChatBot] Session Started');
  });

  it('should return refresh session action', () => {
    const action = new MepChatBotActions.RefreshSession(undefined);
    expect(action.type).toEqual('[ChatBot] Refresh Session');
  });

  it('should return refresh session success action', () => {
    const action = new MepChatBotActions.RefreshSessionSuccess(undefined);
    expect(action.type).toEqual('[ChatBot] Refresh Session Success');
  });

   it('should return refresh session failure action', () => {
    const action = new MepChatBotActions.RefreshSessionFailure(undefined);
    expect(action.type).toEqual('[ChatBot] Refresh Session Failure');
  });
});