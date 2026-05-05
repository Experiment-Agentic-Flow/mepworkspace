import {
  featureScopeFactory,
  featureScopeName,
  featureTranslationImporter,
} from './transloco.scope';

describe('transloco.scope', () => {
  it('exposes feature scope metadata', () => {
    expect(featureScopeName).toBe('workPackages');
    expect(typeof featureScopeFactory).toBe('function');
    expect(typeof featureTranslationImporter).toBe('function');
  });

  ['en-US', 'en-GB'].forEach((lang) => {
    it(`should resolve the feature translation for language ${lang}`, async () => {
      const translations = await featureTranslationImporter(lang, 'i18n');
      const locale = (translations as { default?: { page?: { titleMain?: string } }; page?: { titleMain?: string } })
        .default ?? (translations as { page?: { titleMain?: string } });

      expect(locale).toBeDefined();
      expect(locale.page?.titleMain).toBe('Work Packages');
    });
  });
});
