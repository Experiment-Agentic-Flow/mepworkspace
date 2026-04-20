import {
  featureScopeFactory,
  featureScopeName,
  featureTranslationImporter,
} from './transloco.scope';

describe('transloco.scope', () => {
  it('exposes feature scope metadata', () => {
    expect(featureScopeName).toBe('api-messages-data-access');
    expect(typeof featureScopeFactory).toBe('function');
  });

  it('returns a translation importer function', () => {
    expect(typeof featureTranslationImporter).toBe('function');
  });
});
