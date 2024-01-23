import { TestBed } from '@angular/core/testing';
import { LuckinsIghSearchAdapter, LuckinsSearchAdapter } from '@hcworkspace/hcui/content-provider/luckins/data-access';
import {
  LuckinsComponentProvider,
  LUCKINS_IGH_PROVIDER_KEY,
  LUCKINS_PROVIDER_KEY,
} from '@hcworkspace/hcui/content-provider/luckins/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { LuckinsSearchConfigFactory } from './luckins-search-config.factory';

describe('LucinsContentSearchConfigFactory', () => {
  beforeEach(() => {
    const mockLuckinsAdapter = MockService(LuckinsSearchAdapter, { filterCategoriesSupported: true });
    const mockLuckinsIGHAdapter = MockService(LuckinsIghSearchAdapter, { keywordSearchSupported: false });

    const mockColumnFactory = MockService(ColumnFactory, { getColumns: () => of([{} as any]) });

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
        LuckinsSearchConfigFactory,
        { provide: LuckinsSearchAdapter, useFactory: () => mockLuckinsAdapter },
        { provide: LuckinsIghSearchAdapter, useFactory: () => mockLuckinsIGHAdapter },
        { provide: ColumnFactory, useFactory: () => mockColumnFactory },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    });
  });

  describe('Provider Details', () => {
    [
      { provider: LuckinsComponentProvider.Luckins, expectedName: 'Luckins', expectedKey: LUCKINS_PROVIDER_KEY },
      {
        provider: LuckinsComponentProvider.LuckinsIGH,
        expectedName: 'LuckinsIGH',
        expectedKey: LUCKINS_IGH_PROVIDER_KEY,
      },
    ].forEach((testCase) => {
      it(`should return configuration that includes a translated name for the provider`, () => {
        const validTranslationKey = `providerName`;
        const transloco = TestBed.inject(TranslocoService);

        spyOn(transloco, 'selectTranslate')
          .withArgs(jasmine.anything(), jasmine.anything(), jasmine.anything())
          .and.returnValue(of(''))
          .withArgs(validTranslationKey, jasmine.anything(), jasmine.anything())
          .and.returnValue(of(testCase.expectedName));

        const subject = TestBed.inject(LuckinsSearchConfigFactory);
        let searchConfig: ContentSearchProviderConfig;
        subject.getSearchConfig(LuckinsComponentProvider.Luckins).subscribe((result) => (searchConfig = result));

        expect(searchConfig.providerName).toEqual(testCase.expectedName);
      });

      it('should return configuration with the provider key', () => {
        let searchConfig: ContentSearchProviderConfig;
        const subject = TestBed.inject(LuckinsSearchConfigFactory);
        subject.getSearchConfig(testCase.provider).subscribe((result) => (searchConfig = result));

        expect(searchConfig.providerKey).toEqual(testCase.expectedKey);
      });
    });
  });

  describe('Search Adapter', () => {
    [
      { provider: LuckinsComponentProvider.Luckins, expectedAdapter: LuckinsSearchAdapter },
      { provider: LuckinsComponentProvider.LuckinsIGH, expectedAdapter: LuckinsIghSearchAdapter },
    ].forEach((testCase) => {
      it(`should return configuration with the correct search adapter`, () => {
        const expectedAdapter = TestBed.inject(testCase.expectedAdapter);

        const subject = TestBed.inject(LuckinsSearchConfigFactory);
        let searchConfig: ContentSearchProviderConfig;
        subject.getSearchConfig(testCase.provider).subscribe((result) => (searchConfig = result));

        expect(searchConfig.searchAdapter).toEqual(expectedAdapter);
      });
    });
  });

  describe('Column Configuration', () => {
    [{ provider: LuckinsComponentProvider.Luckins }, { provider: LuckinsComponentProvider.LuckinsIGH }].forEach(
      (testCase) => {
        it('should return configuration with the supported columns', () => {
          const expectedColumns = [{ dataField: 'column-a', caption: '' }];
          const columnFactory = TestBed.inject(ColumnFactory);
          spyOn(columnFactory, 'getColumns').withArgs(testCase.provider).and.returnValue(of(expectedColumns));

          let searchConfig: ContentSearchProviderConfig;
          const subject = TestBed.inject(LuckinsSearchConfigFactory);
          subject.getSearchConfig(testCase.provider).subscribe((result) => (searchConfig = result));

          expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
        });
      }
    );
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'selectTranslate').and.returnValue(translateSubject.asObservable());

    const subject = TestBed.inject(LuckinsSearchConfigFactory);
    subject.getSearchConfig(LuckinsComponentProvider.Luckins).subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

    const subject = TestBed.inject(LuckinsSearchConfigFactory);
    subject.getSearchConfig(LuckinsComponentProvider.Luckins).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
  });
});
