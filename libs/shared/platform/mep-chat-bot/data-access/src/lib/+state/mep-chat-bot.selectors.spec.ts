import { SessionResponse } from "../models/session-response.model";
import { MepChatBotState } from "./mep-chat-bot.reducer";
import { mepChatBotQuery } from "./mep-chat-bot.selectors";

describe('MepChatBotSelectors', () => {
  let storeState: {
    chatBot: MepChatBotState;
  };

  let mockSessionResponse = {
    conversationId: 'conv123',
    expiresIn: 3600,
    token: 'token-test'
  } as SessionResponse;

  beforeEach(() => {
    storeState = {
      chatBot: <any> {
        sessionResponse: undefined
      }
    };
  });

  describe('getSessionResponse()', () => {
    it('should return the sessionResponse object from store', () => {
      storeState.chatBot.sessionResponse = mockSessionResponse;

      const result = mepChatBotQuery.getSessionResponse(storeState);
      expect(result).toEqual(mockSessionResponse);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if sessionResponse is ${value} in store`, () => {
        storeState.chatBot.sessionResponse = value;

        const result = mepChatBotQuery.getSessionResponse(storeState);
        expect(result).toEqual(value);
      });
    });
  });
})