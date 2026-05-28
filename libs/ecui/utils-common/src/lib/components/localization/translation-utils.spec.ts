import { TranslocoEvents, TranslocoService } from "@jsverse/transloco";
import { TranslationLanguageChanged } from "./translation-language-changed";

describe('TranslationLanguageChanged', () => {
  let translation: Partial<TranslocoService>;
  let languageChanged: jest.Mock;

  beforeEach(() => {
    jest.resetAllMocks();
    translation = { translate: jest.fn((key) => key) };
    languageChanged = jest.fn();
  });

  describe('isNonEstConScope', () => {
    it('should return false when scope is not a non-est-con scope', () => {
      const tlc = new TranslationLanguageChanged(translation as TranslocoService, languageChanged);

      expect(tlc.isNonEstConScope('hello')).toBe(false);
    });

    it('should return true when scope is a known non-est-con scope', () => {
      const tlc = new TranslationLanguageChanged(translation as TranslocoService, languageChanged);

      expect(tlc.isNonEstConScope('sharedAnnotations')).toBe(true);
      expect(tlc.isNonEstConScope('mepDialog')).toBe(true);
      expect(tlc.isNonEstConScope('mepToolbar')).toBe(true);
      expect(tlc.isNonEstConScope('mepGrid')).toBe(true);
      expect(tlc.isNonEstConScope('projectFilesFeature')).toBe(true);
      expect(tlc.isNonEstConScope('drawingsFeature')).toBe(true);
      expect(tlc.isNonEstConScope('stylesFeature')).toBe(true);
      expect(tlc.isNonEstConScope('layersFeature')).toBe(true);
    });
  });

  describe('translationEvent', () => {
    it('should call languageChanged with event when scope is not a non-est-con scope', () => {
      const tlc = new TranslationLanguageChanged(translation as TranslocoService, languageChanged);
      const event = { payload: { scope: "sharedAnnotations" } } as TranslocoEvents;

      jest.spyOn(tlc, "isNonEstConScope").mockReturnValue(false);

      tlc.translationEvent(event);

      expect(tlc.isNonEstConScope).toHaveBeenCalledTimes(1);
      expect(tlc.isNonEstConScope).toHaveBeenCalledWith("sharedAnnotations");
      expect(languageChanged).toHaveBeenCalledWith(event);
    });

    it('should not call languageChanged when scope is a non-est-con scope', () => {
      const tlc = new TranslationLanguageChanged(translation as TranslocoService, languageChanged);
      const event = { payload: {} } as TranslocoEvents;

      jest.spyOn(tlc, "isNonEstConScope").mockReturnValue(true);

      tlc.translationEvent(event);

      expect(tlc.isNonEstConScope).toHaveBeenCalledTimes(1);
      expect(tlc.isNonEstConScope).toHaveBeenCalledWith("");
      expect(languageChanged).not.toHaveBeenCalled();
    });
  });
});
