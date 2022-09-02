import { LocalizationManager, TransUnit, Translation, LocaleId } from './LocalizationManager';
// Note: Must match supported language
import { GermanTranslation } from './strings.de-DE';

describe(LocalizationManager.name, () => {
  it('Should find Generic_Project', () => {
    const subject = new LocalizationManager();
    expect(subject.getString('Generic_Project')).toBe('Project');
  });

  it('Should find Generic_Project for de-DE', () => {
    let key = 'Generic_Project';
    const subject = new LocalizationManager();
    subject.setLanguage('de-DE');
    const expected = (GermanTranslation as Translation).transUnits.mustFind(tu => tu.id === key).target;
    expect(subject.getString(key) === expected).toBeTruthy();

    key = 'test';
    expect(subject.getString(key) === expected).toBeFalsy();
  });

  it('Should find Generic_Project for en-US', () => {
    let key = 'Generic_Project';
    const subject = new LocalizationManager();
    subject.setLanguage('en-US');
    const expected = (GermanTranslation as Translation).transUnits.mustFind(tu => tu.id === key).target;
    expect(subject.getString(key) === expected).toBe(false);

    key = 'test';
    expect(subject.getString(key) === expected).toBeFalsy();
  });

  it('Should fall back to default language if invalid language occurs', () => {
    const subject = new LocalizationManager();
    subject.setLanguage('invalid-lang');

    subject.getLocaleId();

    //TODO: Expectations
  });

  it('should assign scripts and region based on the LocaleId ', () => {
    const localeId = new LocaleId('nl');
    expect(localeId.region).toBeUndefined();

    const localeId1 = new LocaleId('de-DE-test');
    expect(localeId1.region).toBe('TEST');

    const localeId2 = new LocaleId('de-sample-test-1');
    expect(localeId2.script).toBe('');

    const localeId3 = new LocaleId('d-sample-test');
    expect(localeId3.script).toBe('Sample');
  });

  it('get element text', () => {
    const sampleText = 'SAMPLE_TEXT';
    expect(LocalizationManager.getElementText(sampleText)).toBe(sampleText);

    const elem = document.createElement('div');
    elem.id = sampleText;
    elem.innerText = 'element';
    expect(LocalizationManager.getElementText(sampleText, ['test'])).toBe(sampleText);
  });

  it('get formatted text', () => {
    let sampleText = 'I am [[name]] from [[city]]';
    expect(LocalizationManager.formatElementText(sampleText)).toBe(sampleText);

    const argsObject = { name: 'John', city: 'London' };
    expect(LocalizationManager.formatElementText(sampleText, argsObject)).toBe('I am John from London');

    const argsObject1 = { name: 'John', state: 'London' };
    expect(LocalizationManager.formatElementText(sampleText, argsObject1)).toBe('I am John from [[city]]');

    sampleText = 'I am [[0]] from [[1]]';
    const argsArray = ['John', 'London'];
    expect(LocalizationManager.formatElementText(sampleText, argsArray)).toBe('I am John from London');
  });
});
