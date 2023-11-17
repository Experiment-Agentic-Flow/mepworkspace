import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { ListCategoriesFactory } from './list-categories.factory';
import { FavoriteListsProvider } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/model';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('ListCategoriesFactory', () => {
  beforeEach(() => {
    const scopes = [];
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ListCategoriesFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  [
    {
      provider: FavoriteListsProvider.Electrical,
      expectedListCategories: ['Favorites', DiscriminatorIndustry.Electrical],
    },
    {
      provider: FavoriteListsProvider.Mechanical,
      expectedListCategories: ['Favorites', DiscriminatorIndustry.Mechanical],
    },
    {
      provider: FavoriteListsProvider.HVAC,
      expectedListCategories: ['Favorites', DiscriminatorIndustry.HVAC],
    },
  ].forEach((testCase) => {
    it(`should return the list categories for provider: ${testCase.provider} `, () => {
      const subject = TestBed.inject(ListCategoriesFactory);

      const actualFilters = subject.getListCategories(testCase.provider);
      expect(actualFilters).toEqual(testCase.expectedListCategories);
    });
  });

  it(`should throw an error when no list categories have been configured for the given provider`, () => {
    const subject = TestBed.inject(ListCategoriesFactory);
    const getListCategoriesWithError = () => subject.getListCategories('unconfigured' as FavoriteListsProvider);

    expect(getListCategoriesWithError).toThrowError();
  });
});
