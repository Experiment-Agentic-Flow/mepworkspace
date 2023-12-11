import { TestBed } from '@angular/core/testing';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { ResultFilterFactory } from './results-filter.factory';

describe('ResultFilterFactory', () => {
  beforeEach(() => {
    const scopes = [];
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        ResultFilterFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  [
    {
      provider: TopazComponentProvider.ElectricalNA,
      expectedFilterProperties: ['manufacturerName', 'productType', 'componentName'],
    },
    {
      provider: TopazComponentProvider.MechanicalNA,
      expectedFilterProperties: ['manufacturerName', 'productType', 'componentName'],
    },
    {
      provider: TopazComponentProvider.ElectricalUK,
      expectedFilterProperties: ['manufacturerName', 'productType'],
    },
    {
      provider: TopazComponentProvider.MechanicalUK,
      expectedFilterProperties: ['manufacturerName', 'productType'],
    },
  ].forEach((testCase) => {
    it(`should return the filter properties for provider: ${testCase.provider} `, () => {
      const subject = TestBed.inject(ResultFilterFactory);
      let categories: { filterProperty: string; filterHeading: string }[];
      subject.getFilterCategories(testCase.provider).subscribe((result) => (categories = result));

      const actualFilterProperties = categories.map((f) => f.filterProperty);
      expect(actualFilterProperties).toEqual(jasmine.arrayContaining(testCase.expectedFilterProperties));
      expect(categories.length).toEqual(testCase.expectedFilterProperties.length);
    });
  });

  it(`should throw an error when no filters have been configured for the given provider`, () => {
    const subject = TestBed.inject(ResultFilterFactory);
    const getCategoriesWithError = () => subject.getFilterCategories("unconfigured" as TopazComponentProvider).subscribe();

    expect(getCategoriesWithError).toThrowError();
  });

  [
    {
      provider: TopazComponentProvider.ElectricalNA,
      filterProperty: 'manufacturerName',
      expectedHeading: 'heading-a',
    },
    { provider: TopazComponentProvider.ElectricalNA, filterProperty: 'productType', expectedHeading: 'heading-b' },
    { provider: TopazComponentProvider.ElectricalNA, filterProperty: 'componentName', expectedHeading: 'heading-c' },
  ].forEach((testCase) => {
    it(`should return a translated filter heading for result filter: ${testCase.filterProperty} `, () => {
      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'selectTranslate')
        .withArgs(jasmine.anything(), jasmine.anything(), undefined)
        .and.returnValue(of(''))
        .withArgs(`resultFilters.${testCase.filterProperty}`, jasmine.anything(), undefined)
        .and.returnValue(of(testCase.expectedHeading));

      const subject = TestBed.inject(ResultFilterFactory);
      let categories: { filterProperty: string; filterHeading: string }[];
      subject.getFilterCategories(testCase.provider).subscribe((result) => (categories = result));

      const actualFilterHeading = categories.find((f) => f.filterProperty === testCase.filterProperty).filterHeading;
      expect(actualFilterHeading).toEqual(testCase.expectedHeading);
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'selectTranslate').and.returnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ResultFilterFactory);
    subject.getFilterCategories(TopazComponentProvider.ElectricalNA).subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

    const subject = TestBed.inject(ResultFilterFactory);
    subject.getFilterCategories(TopazComponentProvider.ElectricalNA).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
  });
});
