import { TestBed } from '@angular/core/testing';
import { ItemLibraryListItemResolver } from './item-library-list-item.resolver';
import { FEATURE_SCOPE_IDENTIFIER } from '../../feature-scope';
import { ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

describe('ItemLibraryListItemResolver', () => {
  let licenseApi: LicenseApi;
  beforeEach(() => {
    licenseApi = MockService(LicenseApi);
    licenseApi.getFeatureFlagStatus = () => of(false);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ItemLibraryListItemResolver,
        { provide: LicenseApi, useValue: licenseApi },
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
      licenseApi.getFeatureFlagStatus = () => of(true);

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
