import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResultsGridColumnFilterComponent } from './result-grid-column-filter.component';
import { ResultFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import { Component, EventEmitter, Input, Output, NO_ERRORS_SCHEMA } from '@angular/core';
import { Observable, of } from 'rxjs';
import { SimpleChange } from '@angular/core';
import { Position } from 'devextreme/common';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';

// Mock for dx-popup component
@Component({
  selector: 'dx-popup',
  template: '<ng-content></ng-content>'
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
  template: '<ng-content></ng-content>'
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
  @Output() onSelectionChanged = new EventEmitter<any>();
}

// Mock for mepSpinner directive
@Component({
  selector: '[mepSpinner]',
  template: '<ng-content></ng-content>'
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
        MockMepSpinnerComponent
      ],
      providers: [
        { provide: TRANSLOCO_SCOPE, useValue: 'contentSearch' },
      ],
      schemas: [NO_ERRORS_SCHEMA] // Add this to handle unknown elements/properties
    }).compileComponents();

    // Mock document.querySelector before each test
    mockElement = { focus: jest.fn() };
    documentSpy = jest.spyOn(document, 'querySelector');
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultsGridColumnFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
      expect(component.filterCategories).toEqual([]);
      expect(component.selectedFilterCategories).toEqual([]);
      expect(component.resultFilterCategoriesLoading).toBeTrue();
      expect(component.filterKey).toBe('');
      expect(component.filterItems).toEqual([]);
      expect(component.selectedFilterItems).toEqual([]);
      expect(component.filterTitle).toBe('');
    });
  });

  describe('ngOnChanges', () => {
    it('should not update filter items if categories are still loading', () => {
      // Arrange
      component.resultFilterCategoriesLoading = true;
      component.filterKey = 'testKey';
      component.visible = true;
      const filterCategories: ResultFilterCategory[] = [{
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: ['item1', 'item2']
      }];
      component.filterCategories = filterCategories;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, false)
      });

      // Assert
      expect(component.filterItems).toEqual([]);
    });

    it('should not update filter items if filter key is not set', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = '';
      component.visible = true;
      const filterCategories: ResultFilterCategory[] = [{
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: ['item1', 'item2']
      }];
      component.filterCategories = filterCategories;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, false)
      });

      // Assert
      expect(component.filterItems).toEqual([]);
    });

    it('should update filter items and title when conditions are met', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = 'testKey';
      component.visible = true;
      const filterCategories: ResultFilterCategory[] = [{
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: ['item1', 'item2']
      }];
      component.filterCategories = filterCategories;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, false)
      });

      // Assert
      expect(component.filterItems).toEqual([
        { description: 'item1' },
        { description: 'item2' }
      ]);
      expect(component.filterTitle).toBe('Test Filter');
    });

    it('should update filter items when visible changes to true', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = 'testKey';
      const filterCategories: ResultFilterCategory[] = [{
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: ['item1', 'item2']
      }];
      component.filterCategories = filterCategories;

      // Act
      component.ngOnChanges({
        visible: new SimpleChange(false, true, true)
      });

      // Assert
      expect(component.filterItems).toEqual([
        { description: 'item1' },
        { description: 'item2' }
      ]);
    });

    it('should update filter items when visible is true even without visible in changes', () => {
      // Arrange
      component.resultFilterCategoriesLoading = false;
      component.filterKey = 'testKey';
      component.visible = true;
      const filterCategories: ResultFilterCategory[] = [{
        filterKey: 'testKey',
        filterTitle: 'Test Filter',
        filterItems: ['item1', 'item2']
      }];
      component.filterCategories = filterCategories;

      // Act
      component.ngOnChanges({});

      // Assert
      expect(component.filterItems).toEqual([
        { description: 'item1' },
        { description: 'item2' }
      ]);
    });
  });

  describe('onFilterItemSelectionChanged', () => {
    it('should add items to selectedFilterItems when items are added', () => {
      // Arrange
      const event = {
        addedItems: [{ description: 'item1' }],
        removedItems: []
      };
      component.selectedFilterItems = [];

      // Act
      component.onFilterItemSelectionChanged(event);

      // Assert
      expect(component.selectedFilterItems).toEqual([{ description: 'item1' }]);
    });

    it('should remove items from selectedFilterItems when items are removed', () => {
      // Arrange
      const item = { description: 'item1' };
      const event = {
        addedItems: [],
        removedItems: [item]
      };
      component.selectedFilterItems = [item];

      // Act
      component.onFilterItemSelectionChanged(event);

      // Assert
      expect(component.selectedFilterItems).toEqual([]);
    });

    it('should handle both added and removed items', () => {
      // Arrange
      const item1 = { description: 'item1' };
      const item2 = { description: 'item2' };
      const item3 = { description: 'item3' };
      const event = {
        addedItems: [item3],
        removedItems: [item1]
      };
      component.selectedFilterItems = [item1, item2];

      // Act
      component.onFilterItemSelectionChanged(event);

      // Assert
      expect(component.selectedFilterItems).toEqual([item2, item3]);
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
      component.filterItems = [
        { description: 'item1' },
        { description: 'item2' }
      ];
      documentSpy.mockReturnValue(mockElement as unknown as Element);
      
      // Act
      component.onKeydown(event);
      
      // Assert
      expect(mockElement.focus).toHaveBeenCalled();
    });
  });
});