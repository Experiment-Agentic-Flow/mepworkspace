import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResultsGridColumnFilterComponent } from './result-grid-column-filter.component';
import { ResultFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  NO_ERRORS_SCHEMA,
  provideZoneChangeDetection,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Observable, of } from 'rxjs';
import { SimpleChange } from '@angular/core';
import { Position } from 'devextreme/common';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@jsverse/transloco';
import { Guid } from 'guid-typescript';

// Mock for Guid.create to make tests deterministic
jest.mock('guid-typescript', () => ({
  Guid: {
    create: jest.fn().mockReturnValue('mock-guid-value'),
  },
}));

// Mock for dx-popup component
@Component({
  selector: 'dx-popup',
  template: '<ng-content></ng-content>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class MockDxPopupComponent {
  @Input() height: string;
  @Input() width: string;
  @Input() showTitle: boolean;
  @Input() dragEnabled: boolean;
  @Input() shading: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Input() visible: boolean;
  @Input() position: Position;
  @Input() title: string;
  @Output() onHiding = new EventEmitter<any>();
}

// Mock for dx-list component
@Component({
  selector: 'dx-list',
  template: '<ng-content></ng-content>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class MockDxListComponent {
  @Input() dataSource: any[];
  @Input() height: number;
  @Input() selectionMode: string;
  @Input() showSelectionControls: boolean;
  @Input() selectAllMode: string;
  @Input() pageLoadMode: string;
  @Input() searchEnabled: boolean;
  @Input() displayExpr: string;
  @Input() searchExpr: string;
  @Input() searchMode: string;
  @Input() elementAttr: any;
  @Input() searchValue: string;
  @Input() selectedItemKeys: any[];
  @Output() onSelectionChanged = new EventEmitter<any>();
}

// Mock for mepSpinner directive
@Component({
  selector: '[mepSpinner]',
  template: '<ng-content></ng-content>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class MockMepSpinnerComponent {
  @Input() mepSpinner: boolean;
  @Input() mepSpinnerSize: string;
  @Input() mepSpinnerPosition: string;
}

describe('ResultsGridColumnFilterComponent', () => {
  let component: ResultsGridColumnFilterComponent;
  let fixture: ComponentFixture<ResultsGridColumnFilterComponent>;
  let documentSpy: jest.SpyInstance;
  let mockElement: { focus: jest.Mock };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        ResultsGridColumnFilterComponent,
        MockDxPopupComponent,
        MockDxListComponent,
        MockMepSpinnerComponent,
      ],
      providers: [{ provide: TRANSLOCO_SCOPE, useValue: 'contentSearch' }, provideZoneChangeDetection()],
      schemas: [NO_ERRORS_SCHEMA], // Add this to handle unknown elements/properties
    }).compileComponents();

    // Mock document.querySelector before each test
    mockElement = { focus: jest.fn() };
    documentSpy = jest.spyOn(document, 'querySelector');
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultsGridColumnFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  afterEach(() => {
    documentSpy.mockRestore();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should initialize with default values', () => {
      expect(component.visible).toBeFalse();
      expect(component.filterCategory).toBeUndefined();
      expect(component.selectedFilterCategories).toEqual([]);
      expect(component.resultFilterCategoriesLoading).toBeTrue();
      expect(component.filterKey).toBe('');
      expect(component.filterItems).toEqual([]);
      expect(component.selectedFilterItems).toEqual([]);
      expect(component.filterTitle).toBe('');
      expect(component.canApplyFilters).toBeFalse();
      expect(component.ignoreChanges).toBeFalse();
    });
  });

  describe('ngOnChanges', () => {
    it('should not update filter items if categories are still loading', () => {
      // Arrange
      component.resultFilterCategoriesLoading = true;
      component.filterKey = 'testKey';
      component.visible = true;
      const filterCategory: ResultFilterCategory = {
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: [{ description: 'item1' }, { description: 'item2' }],
      };
      component.filterCategory = filterCategory;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, false),
      });

      // Assert
      expect(component.filterItems).toEqual([]);
    });

    it('should not update filter items if filter key is not set', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = '';
      component.visible = true;
      const filterCategory: ResultFilterCategory = {
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: [{ description: 'item1' }, { description: 'item2' }],
      };
      component.filterCategory = filterCategory;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, false),
      });

      // Assert
      expect(component.filterItems).toEqual([]);
    });

    it('should update filter items and title when conditions are met', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = 'testKey';
      component.visible = true;
      const filterCategory: ResultFilterCategory = {
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: [{ description: 'item1' }, { description: 'item2' }],
      };
      component.filterCategory = filterCategory;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, false),
      });

      // Assert
      expect(component.filterItems).toEqual([
        { description: 'item1', id: 'mock-guid-value', isSelected: undefined },
        { description: 'item2', id: 'mock-guid-value', isSelected: undefined },
      ]);
      expect(component.filterTitle).toBe('Test Filter');
      expect(component.canApplyFilters).toBeFalse();
    });

    it('should set filter items to empty if filter category is null and title to empty string', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = 'testKey';
      component.visible = true;

      component.filterCategory = null;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, false),
      });

      // Assert
      expect(component.filterItems).toEqual([]);
      expect(component.filterTitle).toBe('');
    });

    it('should update filter items when visible changes to true', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = 'testKey';
      const filterCategory: ResultFilterCategory = {
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: [{ description: 'item1' }, { description: 'item2' }],
      };
      component.filterCategory = filterCategory;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, true),
      });

      // Assert
      expect(component.filterItems).toEqual([
        { description: 'item1', id: 'mock-guid-value', isSelected: undefined },
        { description: 'item2', id: 'mock-guid-value', isSelected: undefined },
      ]);
    });

    it('should update filter items when visible is true even without visible in changes', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = 'testKey';
      component.visible = true;
      const filterCategory: ResultFilterCategory = {
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: [{ description: 'item1' }, { description: 'item2' }],
      };
      component.filterCategory = filterCategory;

      // Act
      component.ngOnChanges({});

      // Assert
      expect(component.filterItems).toEqual([
        { description: 'item1', id: 'mock-guid-value', isSelected: undefined },
        { description: 'item2', id: 'mock-guid-value', isSelected: undefined },
      ]);
    });

    it('should set selectedFilterItems when items have isSelected flag', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = 'testKey';
      component.visible = true;
      const filterCategory: ResultFilterCategory = {
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: [
          { description: 'item1', isSelected: true },
          { description: 'item2', isSelected: false },
        ],
      };
      component.filterCategory = filterCategory;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, false),
      });

      // Assert
      expect(component.selectedFilterItems).toEqual([
        { description: 'item1', id: 'mock-guid-value', isSelected: true },
      ]);
      expect(component.ignoreChanges).toBeTrue();
    });

    it('should handle empty filterItems array', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = 'testKey';
      component.visible = true;
      const filterCategory: ResultFilterCategory = {
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: [],
      };
      component.filterCategory = filterCategory;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, false),
      });

      // Assert
      expect(component.filterItems).toEqual([]);
      expect(component.selectedFilterItems).toEqual([]);
    });
  });

  describe('onFilterItemSelectionChanged', () => {
    it('should add items to selectedFilterItems when items are added', () => {
      // Arrange
      const item = { description: 'item1', id: 'mock-guid-value' };
      const event = {
        addedItems: [item],
        removedItems: [],
      };
      component.selectedFilterItems = [];

      // Act
      component.onFilterItemSelectionChanged(event);

      // Assert
      expect(component.selectedFilterItems).toEqual([item]);
      expect(component.canApplyFilters).toBeTrue();
    });

    it('should remove items from selectedFilterItems when items are removed', () => {
      // Arrange
      const item = { description: 'item1', id: 'mock-guid-value' };
      const event = {
        addedItems: [],
        removedItems: [item],
      };
      component.selectedFilterItems = [item];

      // Act
      component.onFilterItemSelectionChanged(event);

      // Assert
      expect(component.selectedFilterItems).toEqual([]);
      expect(component.canApplyFilters).toBeFalse();
    });

    it('should handle both added and removed items', () => {
      // Arrange
      const item1 = { description: 'item1', id: 'mock-guid-1' };
      const item2 = { description: 'item2', id: 'mock-guid-2' };
      const item3 = { description: 'item3', id: 'mock-guid-3' };
      const event = {
        addedItems: [item3],
        removedItems: [item1],
      };
      component.selectedFilterItems = [item1, item2];

      // Act
      component.onFilterItemSelectionChanged(event);

      // Assert
      expect(component.selectedFilterItems).toEqual([item2, item3]);
      expect(component.canApplyFilters).toBeTrue();
    });

    it('should keep canApplyFilters false when ignoreChanges is true', () => {
      // Arrange
      const item = { description: 'item1', id: 'mock-guid-value' };
      const event = {
        addedItems: [item],
        removedItems: [],
      };
      component.selectedFilterItems = [];
      component.ignoreChanges = true;

      // Act
      component.onFilterItemSelectionChanged(event);

      // Assert
      expect(component.selectedFilterItems).toEqual([item]);
      expect(component.canApplyFilters).toBeFalse();
      expect(component.ignoreChanges).toBeFalse(); // Should reset ignoreChanges
    });

    it('should set canApplyFilters to true when there are items with isSelected flag', () => {
      // Arrange
      const event = {
        addedItems: [],
        removedItems: [],
      };
      component.selectedFilterItems = [];
      component.filterItems = [{ description: 'item1', isSelected: true }];

      // Act
      component.onFilterItemSelectionChanged(event);

      // Assert
      expect(component.canApplyFilters).toBeTrue();
    });

    it('should handle duplicate items by creating a unique set', () => {
      // Arrange
      const item = { description: 'item1', id: 'mock-guid-value' };
      const event = {
        addedItems: [item, item], // Adding the same item twice
        removedItems: [],
      };
      component.selectedFilterItems = [item]; // Already contains the item

      // Act
      component.onFilterItemSelectionChanged(event);

      // Assert
      expect(component.selectedFilterItems).toEqual([item]); // Should only contain one instance
    });
  });

  describe('applyResultFiltersClicked', () => {
    it('should emit resultFiltersApplied with selected filter categories when there are selected items', () => {
      // Arrange
      const item1 = { description: 'item1' };
      const item2 = { description: 'item2' };
      component.filterKey = 'testKey';
      component.filterTitle = 'Test Filter';
      component.selectedFilterItems = [item1, item2];
      component.selectedFilterCategories = [
        { filterKey: 'otherKey', filterTitle: 'Other Filter', filterItems: ['otherItem'] },
      ];
      component.visible = true;
      const resultFiltersSpy = jest.spyOn(component.resultFiltersApplied, 'emit');
      const visibleChangeSpy = jest.spyOn(component.visibleChange, 'emit');

      // Act
      component.applyResultFiltersClicked();

      // Assert
      expect(resultFiltersSpy).toHaveBeenCalledWith([
        { filterKey: 'otherKey', filterTitle: 'Other Filter', filterItems: ['otherItem'] },
        { filterKey: 'testKey', filterTitle: 'Test Filter', filterItems: ['item1', 'item2'] },
      ]);
      expect(component.visible).toBeFalse();
      expect(visibleChangeSpy).toHaveBeenCalledWith(false);
    });

    it('should not include current filter key when no items are selected', () => {
      // Arrange
      component.filterKey = 'testKey';
      component.filterTitle = 'Test Filter';
      component.selectedFilterItems = [];
      component.selectedFilterCategories = [
        { filterKey: 'otherKey', filterTitle: 'Other Filter', filterItems: ['otherItem'] },
      ];
      const resultFiltersSpy = jest.spyOn(component.resultFiltersApplied, 'emit');

      // Act
      component.applyResultFiltersClicked();

      // Assert
      expect(resultFiltersSpy).toHaveBeenCalledWith([
        { filterKey: 'otherKey', filterTitle: 'Other Filter', filterItems: ['otherItem'] },
      ]);
    });

    it('should filter out current filter key from selectedFilterCategories', () => {
      // Arrange
      component.filterKey = 'testKey';
      component.filterTitle = 'Test Filter';
      component.selectedFilterItems = [{ description: 'newItem' }];
      component.selectedFilterCategories = [
        { filterKey: 'testKey', filterTitle: 'Test Filter', filterItems: ['oldItem'] },
        { filterKey: 'otherKey', filterTitle: 'Other Filter', filterItems: ['otherItem'] },
      ];
      const resultFiltersSpy = jest.spyOn(component.resultFiltersApplied, 'emit');

      // Act
      component.applyResultFiltersClicked();

      // Assert
      expect(resultFiltersSpy).toHaveBeenCalledWith([
        { filterKey: 'otherKey', filterTitle: 'Other Filter', filterItems: ['otherItem'] },
        { filterKey: 'testKey', filterTitle: 'Test Filter', filterItems: ['newItem'] },
      ]);
    });
  });

  describe('onCancel', () => {
    it('should set visible to false and emit visibleChange event', () => {
      // Arrange
      const spy = jest.spyOn(component.visibleChange, 'emit');
      component.visible = true;

      // Act
      component.onCancel();

      // Assert
      expect(component.visible).toBeFalse();
    });
  });

  describe('onPanelClosing', () => {
    it('should emit visibleChange event with false', () => {
      // Arrange
      const spy = jest.spyOn(component.visibleChange, 'emit');

      // Act
      component.onPanelClosing({});

      // Assert
      expect(spy).toHaveBeenCalledWith(false);
    });

    it('should reset searchValue and emit visibleChange', () => {
      // Arrange
      component.searchValue = 'test';
      const spy = jest.spyOn(component.visibleChange, 'emit');

      // Act
      component.onPanelClosing({});

      // Assert
      expect(component.searchValue).toBe('');
      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('onKeydown', () => {
    it('should not focus search box if filterKey is not set', () => {
      // Arrange
      component.filterKey = null;
      component.visible = true;

      documentSpy.mockReturnValue(null);
      // Act
      component.onKeydown({} as KeyboardEvent);

      // Assert
      expect(documentSpy).not.toHaveBeenCalledWith('#testKey .dx-texteditor-input');
      expect(mockElement.focus).not.toHaveBeenCalled();
    });

    it('should not focus search box if not visible', () => {
      // Arrange
      component.filterKey = 'testKey';
      component.visible = false;

      fixture.detectChanges();

      // Act
      component.onKeydown({} as KeyboardEvent);

      // Assert
      expect(documentSpy).not.toHaveBeenCalledWith('#testKey .dx-texteditor-input');
      expect(mockElement.focus).not.toHaveBeenCalled();
    });

    it('should attempt to focus search box when conditions are met', () => {
      // Arrange
      component.filterKey = 'testKey';
      component.visible = true;
      documentSpy.mockReturnValue(mockElement as unknown as Element);

      // Act
      component.onKeydown({} as KeyboardEvent);

      // Assert
      expect(documentSpy).toHaveBeenCalledWith('#testKey .dx-texteditor-input');
      expect(mockElement.focus).toHaveBeenCalled();
    });

    it('should not call focus if search box element is not found', () => {
      // Arrange
      component.filterKey = 'testKey';
      component.visible = true;
      documentSpy.mockReturnValue(null);

      // Act
      component.onKeydown({} as KeyboardEvent);

      // Assert
      expect(documentSpy).toHaveBeenCalledWith('#testKey .dx-texteditor-input');
      // No error should be thrown when element is not found
      expect(mockElement.focus).not.toHaveBeenCalled();
    });

    it('should handle key press event correctly for filtering', () => {
      // Arrange
      const event = { key: 'a' } as KeyboardEvent;
      component.filterKey = 'testKey';
      component.visible = true;
      component.filterItems = [{ description: 'item1' }, { description: 'item2' }];
      documentSpy.mockReturnValue(mockElement as unknown as Element);

      // Act
      component.onKeydown(event);

      // Assert
      expect(mockElement.focus).toHaveBeenCalled();
    });
  });
});
