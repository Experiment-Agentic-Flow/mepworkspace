import { TranslocoEvents, TranslocoService } from "@jsverse/transloco";
import { TranslationLanguageChanged } from "./translation-language-changed";

describe('TranslationLanguageChanged', () => {
  let translation = { translate: (key) => {
    return key
  }} as TranslocoService;
  let languageChanged = () => {};

  describe('isNonEstConScope', () => {
    it('should check isNonEstConScope', () => {
      let tlc = new TranslationLanguageChanged(translation, languageChanged);

      expect(tlc.isNonEstConScope('hello')).toBe(false);
      expect(tlc.isNonEstConScope('sharedAnnotations')).toBe(true);
    });
  });

  describe('translationEvent', () => {
    it('should check scope', () => {
      let tlc = new TranslationLanguageChanged(translation, languageChanged);
      let event = { payload : { scope: "sharedAnnotations" } } as TranslocoEvents;

      let spy1 = jest.spyOn(tlc, "isNonEstConScope").mockReturnValue(false);

      tlc.translationEvent(event);

      expect(spy1).toHaveBeenCalledTimes(1);
    });

    it('should check no scope', () => {
      let tlc = new TranslationLanguageChanged(translation, languageChanged);
      let event = { payload : { } } as TranslocoEvents;

      let spy1 = jest.spyOn(tlc, "isNonEstConScope").mockReturnValue(true);

      tlc.translationEvent(event);

      expect(spy1).toHaveBeenCalledTimes(1);
    });
  });
});
