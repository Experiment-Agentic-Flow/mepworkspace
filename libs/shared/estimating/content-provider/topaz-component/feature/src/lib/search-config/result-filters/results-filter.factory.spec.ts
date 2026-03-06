import { TestBed } from '@angular/core/testing';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { ResultFilterFactory } from './results-filter.factory';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';

describe('ResultFilterFactory', () => {
  beforeEach(() => {
    const featureFlagsApiStub = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    jest.clearAllMocks();
    const scopes = [];
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        ResultFilterFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
      ],
    });
  });

  [
    {
      provider: TopazComponentProvider.ElectricalNA,
      expectedFilterProperties: ['manufacturerName', 'productType', 'componentName', 'installType'],
    },
    {
      provider: TopazComponentProvider.MechanicalNA,
      expectedFilterProperties: ['manufacturerName', 'productType', 'componentName', 'installType'],
    },
    {
      provider: TopazComponentProvider.ElectricalUK,
      expectedFilterProperties: ['manufacturerName', 'productType', 'componentName', 'installType'],
    },
    {
      provider: TopazComponentProvider.MechanicalUK,
      expectedFilterProperties: ['manufacturerName', 'productType', 'componentName', 'installType'],
    },
  ].forEach((testCase) => {
    it(`should return the filter properties for provider: ${testCase.provider} `, () => {
      const subject = TestBed.inject(ResultFilterFactory);
      let categories: { filterProperty: string; filterHeading: string }[];
      subject.getFilterCategories(testCase.provider).subscribe((result) => (categories = result));

      const actualFilterProperties = categories.map((f) => f.filterProperty);
      expect(actualFilterProperties).toEqual(expect.arrayContaining(testCase.expectedFilterProperties));
      expect(categories.length).toEqual(testCase.expectedFilterProperties.length);
    });
  });

  [
    {
      provider: TopazComponentProvider.ElectricalNA,
      expectedFilterProperties: [
        'manufacturerName',
        'productType',
        'componentName',
        'installType',
        'material',
        'color',
        'finish',
      ],
    },
    {
      provider: TopazComponentProvider.MechanicalNA,
      expectedFilterProperties: [
        'manufacturerName',
        'productType',
        'componentName',
        'installType',
        'material',
        'color',
        'finish',
      ],
    },
    {
      provider: TopazComponentProvider.ElectricalUK,
      expectedFilterProperties: [
        'manufacturerName',
        'productType',
        'componentName',
        'installType',
        'material',
        'color',
        'finish',
      ],
    },
    {
      provider: TopazComponentProvider.MechanicalUK,
      expectedFilterProperties: [
        'manufacturerName',
        'productType',
        'componentName',
        'installType',
        'material',
        'color',
        'finish',
      ],
    },
  ].forEach((testCase) => {
    it(`should return the filter properties for provider: ${testCase.provider} if the newTopaz Results Filter is enabled`, () => {
      let featureFlagsApiStub = TestBed.inject(FeatureFlagsApi);
      featureFlagsApiStub.getFlagStatus = jest.fn(() => signal(true));
      const subject = TestBed.inject(ResultFilterFactory);
      let categories: { filterProperty: string; filterHeading: string }[];
      subject.getFilterCategories(testCase.provider).subscribe((result) => (categories = result));

      const actualFilterProperties = categories.map((f) => f.filterProperty);
      expect(actualFilterProperties).toEqual(expect.arrayContaining(testCase.expectedFilterProperties));
      expect(categories.length).toEqual(testCase.expectedFilterProperties.length);
    });
  });

  it(`should throw an error when no filters have been configured for the given provider`, () => {
    const subject = TestBed.inject(ResultFilterFactory);
    const getCategoriesWithError = () =>
      subject.getFilterCategories('unconfigured' as TopazComponentProvider).subscribe();

    expect(getCategoriesWithError).toThrow();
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
      jest.spyOn(transloco, 'selectTranslate').mockImplementation((key) => {
        if (key === `resultFilters.${testCase.filterProperty}`) {
          return of(testCase.expectedHeading);
        }
        return of('');
      });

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
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ResultFilterFactory);
    subject.getFilterCategories(TopazComponentProvider.ElectricalNA).subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(ResultFilterFactory);
    subject.getFilterCategories(TopazComponentProvider.ElectricalNA).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });
});
