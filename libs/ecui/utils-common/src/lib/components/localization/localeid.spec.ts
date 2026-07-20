import { LocaleId } from './localeid';

describe('LocaleId', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('when locale has no region separator', () => {
    it('should set primary to the full language tag and leave region undefined', () => {
      const localeId = new LocaleId('nl');

      expect(localeId.primary).toBe('nl');
      expect(localeId.region).toBeUndefined();
      expect(localeId.script).toBeUndefined();
      expect(localeId.variant).toBeUndefined();
    });
  });

  describe('when locale has two parts (primary-region)', () => {
    it('should normalise primary to lowercase and region to uppercase when given mixed-case input', () => {
      const localeId = new LocaleId('EN-us');

      expect(localeId.primary).toBe('en');
      expect(localeId.region).toBe('US');
      expect(localeId.script).toBe('');
      expect(localeId.variant).toBe('');
    });

    it('should normalise region to uppercase when given lowercase region', () => {
      const localeId = new LocaleId('en-us');

      expect(localeId.primary).toBe('en');
      expect(localeId.region).toBe('US');
      expect(localeId.script).toBe('');
      expect(localeId.variant).toBe('');
    });
  });

  describe('when locale has three parts (primary-script-region)', () => {
    it('should parse script in TitleCase and region in uppercase when script has more than one character', () => {
      const localeId = new LocaleId('D-sample-test');

      expect(localeId.primary).toBe('d');
      expect(localeId.script).toBe('Sample');
      expect(localeId.region).toBe('TEST');
      expect(localeId.variant).toBe('');
    });

    it('should parse script in TitleCase and region in uppercase when script has two characters', () => {
      const localeId = new LocaleId('DE-de-test');

      expect(localeId.primary).toBe('de');
      expect(localeId.script).toBe('De');
      expect(localeId.region).toBe('TEST');
      expect(localeId.variant).toBe('');
    });
  });

  describe('when locale has more than three parts', () => {
    it('should leave script, region and variant as empty strings when there are four or more parts', () => {
      const fourParts = new LocaleId('de-sample-test-1');
      const fiveParts = new LocaleId('de-sample-test-1-extra');

      expect(fourParts.primary).toBe('de');
      expect(fourParts.script).toBe('');
      expect(fourParts.region).toBe('');
      expect(fourParts.variant).toBe('');

      expect(fiveParts.primary).toBe('de');
      expect(fiveParts.script).toBe('');
      expect(fiveParts.region).toBe('');
      expect(fiveParts.variant).toBe('');
    });
  });
});
