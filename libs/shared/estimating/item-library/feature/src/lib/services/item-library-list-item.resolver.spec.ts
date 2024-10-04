import { TestBed } from '@angular/core/testing';
import { ItemLibraryListItemResolver } from './item-library-list-item.resolver';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ItemLibraryListItemResolver', () => {
  let featureFlagsApi: FeatureFlagsApi;
  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.getFeatureFlagStatus = () => of(false);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ItemLibraryListItemResolver,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ItemLibraryListItemResolver);
    expect(subject).toBeTruthy();
  });

  it('should have a feature scope defined', () => {
    const subject = TestBed.inject(ItemLibraryListItemResolver);
    expect(subject.scope).toEqual(FEATURE_SCOPE_IDENTIFIER);
  });

  describe('resolveNewItem', () => {
    it('should return a new list item with default properties set', () => {
      const expectedNewItem: ResolvedListItem = {
        description: undefined,
        itemProps: {
          catalogNumber: '',
          material: '',
          manufacturer: '',
          itemType: '',
          size: '',
          unitPrice: 0.0,
          priceQuantity: 1,
          laborHours: 0.0,
          laborQuantity: 1,
          measureType: 'count',
        },
      };

      const subject = TestBed.inject(ItemLibraryListItemResolver);

      // Act
      let result;
      subject.resolveNewItem().subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual(expect.objectContaining(expectedNewItem));
    });

    it('should return a new list item with default properties set - multiple labor enabled', () => {
      featureFlagsApi.getFeatureFlagStatus = () => of(true);

      const expectedNewItem: ResolvedListItem = {
        description: undefined,
        itemProps: {
          catalogNumber: '',
          material: '',
          manufacturer: '',
          itemType: '',
          size: '',
          unitPrice: 0.0,
          priceQuantity: 1,
          laborHours: 0.0,
          labor2Hours: 0.0,
          labor3Hours: 0.0,
          netPrice: 0.0,
          discountMultiplier: 1.0,
          laborQuantity: 1,
          measureType: 'count',
        },
      };

      const subject = TestBed.inject(ItemLibraryListItemResolver);

      // Act
      let result;
      subject.resolveNewItem().subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual(expect.objectContaining(expectedNewItem));
    });

    it('should return a new list item with default properties set - migrate legacy items enabled', () => {
      featureFlagsApi.getFeatureFlagStatus = () => of(true);

      const expectedNewItem: ResolvedListItem = {
        description: undefined,
        itemProps: {
          catalogNumber: '',
          material: '',
          manufacturer: '',
          itemType: '',
          size: '',
          unitPrice: 0.0,
          priceQuantity: 1,
          laborHours: 0.0,
          labor2Hours: 0.0,
          labor3Hours: 0.0,
          netPrice: 0.0,
          discountMultiplier: 1.0,
          laborQuantity: 1,
          measureType: 'count',
        },
      };

      const subject = TestBed.inject(ItemLibraryListItemResolver);

      // Act
      let result;
      subject.resolveNewItem().subscribe((resolvedItem) => (result = resolvedItem));

      // Assert
      expect(result).toEqual(expect.objectContaining(expectedNewItem));
    });
  });
});
