import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  PatternSymbolCategory,
  SearchResult,
  getAutoCountCategoriesByIndustry,
} from '@hcworkspace/shared/estimating/autocount/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { AutoCountEditableCategoryComponent } from './autocount-editable-category.component';

describe('AutoCountEditableCategoryComponent', () => {
  let autocountFacade: AutocountFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(async () => {
    jest.resetAllMocks();

    autocountFacade = MockService(AutocountFacade, {
      activeDrawingSearches: signal([] as SearchResult[]),
    });
    spyOnAllFunctions(autocountFacade);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateIndustry: signal(Industry.Electrical),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        AutoCountEditableCategoryComponent,
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  let component: AutoCountEditableCategoryComponent;
  let fixture: ComponentFixture<AutoCountEditableCategoryComponent>;

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent(primarySearchId: string) {
    fixture = TestBed.createComponent(AutoCountEditableCategoryComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('primarySearchId', primarySearchId);
    fixture.detectChanges();

    return component;
  }

  describe('selected category', () => {
    it('should return the category when the primary search exists', () => {
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'search-id',
            category: PatternSymbolCategory.FireAlarm,
          } as SearchResult,
        ])
      );

      createComponent('search-id');

      expect(component.category()).toEqual(PatternSymbolCategory.FireAlarm);
    });

    it('should return undefined when the primary search does not exist', () => {
      jest.spyOn(autocountFacade, 'activeDrawingSearches').mockImplementation(
        signal([
          {
            searchId: 'other-search-id',
            category: PatternSymbolCategory.FireAlarm,
          } as SearchResult,
        ])
      );

      createComponent('search-id');

      expect(component.category()).toBeUndefined();
    });
  });

  describe('available categories', () => {
    it('should build translated items for the selected industry when categories exist', () => {
      const categories = [...getAutoCountCategoriesByIndustry(Industry.Electrical)];

      createComponent('search-id');

      expect(component.items()).toEqual(
        categories
          .map((category) => ({
            label: `autoCount.categories.${category}`,
            value: category,
          }))
          .sort((a, b) => a.label.localeCompare(b.label))
      );
    });

    it('should return an a non empty list even when the estimate has no industry set', () => {
      // ContractMaster does not set an industry on LiveCount jobs
      jest.spyOn(estimatesApi, 'selectedEstimateIndustry').mockImplementation(signal(null));

      createComponent('search-id');

      expect(component.items().length).toBeGreaterThan(0);
    });
  });

  describe('saving selected category', () => {
    it('should patch the primary search when the selected category changes', () => {
      createComponent('search-id');

      component.onSelectionChanged({ value: PatternSymbolCategory.Security });

      expect(autocountFacade.patchSearch).toHaveBeenCalledWith('search-id', {
        category: PatternSymbolCategory.Security,
      });
    });
  });
});
