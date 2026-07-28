import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ManagePropertyContainerComponent } from './manage-property-container.component';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSplitModule } from 'angular-split';
import { MockComponent, MockModule } from 'ng-mocks';
import { DxButtonModule, DxScrollViewComponent, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { ManagePropertyRowComponent } from '../manage-property-row/manage-property-row.component';
import { AddCustomPropertyComponent } from '../add-custom-property/add-custom-property.component';
import { Model3D, PropertyInfo, PropertyOrigin } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { of } from 'rxjs';
import { FilterableItemSelectionEvent, FilterCategoryType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { signal } from '@angular/core';
import { CommonModule } from '@angular/common';

describe('ManagePropertyContainerComponent', () => {
  let component: ManagePropertyContainerComponent;
  let fixture: ComponentFixture<ManagePropertyContainerComponent>;
  let modelsFacadeMock: Partial<ModelsFacade>;
  let featureFlagsApiMock: Partial<FeatureFlagsApi>;

  let hasCustomPropertiesFeatureFlag: boolean;

  beforeEach(async () => {
    jest.resetAllMocks();
    hasCustomPropertiesFeatureFlag = true;
    modelsFacadeMock = {
      models$: of([
        { id: '1', activeVersion: { name: 'Model 1' } } as Model3D,
        { id: '2', activeVersion: { name: 'Model 2' } } as Model3D,
      ]),
    };

    featureFlagsApiMock = {
      getFlagStatus: () => signal(hasCustomPropertiesFeatureFlag),
    };

    await TestBed.configureTestingModule({
      imports: [
        ManagePropertyContainerComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(DxTemplateModule),
      ],
      providers: [
        { provide: ModelsFacade, useValue: modelsFacadeMock },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(ManagePropertyContainerComponent, {
        set: {
          imports: [
            CommonModule,
            TranslocoModule,
            MockModule(AngularSplitModule),
            MockComponent(DxScrollViewComponent),
            MockModule(DxButtonModule),
            MockModule(DxTooltipModule),
            MockComponent(ManagePropertyRowComponent),
            MockComponent(AddCustomPropertyComponent),
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ManagePropertyContainerComponent);
    component = fixture.componentInstance;
    component.activeColumnsList = [
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description' },
      { id: 'origin', name: 'origin' },
    ];
    fixture.detectChanges();
  });

  it('should create a deep copy of inactiveColumnsList in originalInactiveColumnsList', () => {
    const mockColumns: PropertyInfo[] = [
      { id: 'col1', modelId: 'm1', setName: 'Set1', name: 'Column 1' } as PropertyInfo,
      { id: 'col2', modelId: 'm1', setName: 'Set2', name: 'Column 2' } as PropertyInfo,
    ];
    component.inactiveColumnsList = mockColumns;

    component.ngOnInit();

    expect(component.originalInactiveColumnsList).toHaveLength(2);
    expect(component.originalInactiveColumnsList).toEqual(mockColumns);
  });

  describe('models$', () => {
    it('should populate modelIdNameList from modelsFacade observable', () => {
      expect(component.modelIdNameList).toEqual([
        { id: '1', name: 'Model 1', selected: true },
        { id: '2', name: 'Model 2', selected: true },
      ]);
    });
  });

  describe('propertyTypesList', () => {
    it('should initialize with two property types with translated names', () => {
      expect(component.propertyTypesList).toHaveLength(2);
      expect(component.propertyTypesList[0]).toEqual({
        id: 'quantityProperties',
        name: expect.any(String),
        selected: true,
      });
      expect(component.propertyTypesList[1]).toEqual({
        id: 'descriptiveProperties',
        name: expect.any(String),
        selected: true,
      });
    });

    it('should have all property types selected by default', () => {
      component.propertyTypesList.forEach((propType) => {
        expect(propType.selected).toEqual(true);
      });
    });
  });

  it('should initialize component with correct column categorization', () => {
    expect(component).toBeTruthy();
    expect(component.fixedColumns).toEqual(['itemType', 'itemDescription']);
    expect(component.fixedActiveColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description' },
    ]);
    expect(component.draggableActiveColumnsList).toEqual([{ id: 'origin', name: 'origin' }]);
  });

  it('should emit popup closed event when cancel button is clicked', () => {
    let cancelSpy = jest.spyOn(component.managePropertyPopupClosed, 'emit');
    component.closeManagePropertyPopup();

    expect(cancelSpy).toHaveBeenCalled();
  });

  it('should add column to active list and draggable list when activating a draggable column', () => {
    component.inactiveColumnsList = [{ id: 'count', name: 'count' }];

    component.activateColumn('count');
    expect(component.activeColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description' },
      { id: 'origin', name: 'origin' },
      { id: 'count', name: 'count', activatedDate: expect.any(Date) },
    ]);
    expect(component.inactiveColumnsList).toEqual([]);
    expect(component.fixedActiveColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description' },
    ]);
    expect(component.draggableActiveColumnsList).toEqual([
      { id: 'origin', name: 'origin' },
      { id: 'count', name: 'count', activatedDate: expect.any(Date) },
    ]);
  });

  it('should remove the column from filteredInactiveColumnsList when activating a column', () => {
    component.inactiveColumnsList = [{ id: 'count', name: 'count' }];
    component.filteredInactiveColumnsList = [{ id: 'count', name: 'count' }];

    component.activateColumn('count');
    expect(component.filteredInactiveColumnsList).toEqual([]);
  });

  it('should do nothing when activating a column that does not exist in inactiveColumnsList', () => {
    // Arrange
    const activeListBefore = [...component.activeColumnsList];
    const inactiveListBefore = [...component.inactiveColumnsList];

    // Act
    component.activateColumn('nonExistentColumn');

    // Assert
    expect(component.activeColumnsList).toEqual(activeListBefore);
    expect(component.inactiveColumnsList).toEqual(inactiveListBefore);
  });

  it('should add column to active list and fixed list when activating a fixed column', () => {
    component.inactiveColumnsList = [{ id: 'itemDescription', name: 'Item Description' }];
    component.activeColumnsList = [
      { id: 'itemType', name: 'Item Type' },
      { id: 'origin', name: 'origin' },
    ];
    component.fixedActiveColumnsList = [{ id: 'itemType', name: 'Item Type' }];

    component.activateColumn('itemDescription');
    expect(component.activeColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'origin', name: 'origin' },
      { id: 'itemDescription', name: 'Item Description', activatedDate: expect.any(Date) },
    ]);
    expect(component.inactiveColumnsList).toEqual([]);
    expect(component.fixedActiveColumnsList).toEqual([
      { id: 'itemType', name: 'Item Type' },
      { id: 'itemDescription', name: 'Item Description', activatedDate: expect.any(Date) },
    ]);
    expect(component.draggableActiveColumnsList).toEqual([{ id: 'origin', name: 'origin' }]);
  });

  it('should move column to inactive list and remove from fixed list when deactivating a fixed visible item', () => {
    component.inactiveColumnsList = [{ id: 'origin', name: 'origin' }];
    component.activeColumnsList = [
      { id: 'itemType', name: 'Item Type' },
      { id: 'count', name: 'count' },
    ];
    component.fixedActiveColumnsList = [{ id: 'itemType', name: 'Item Type' }];

    component.deactivateColumn('itemType');
    expect(component.inactiveColumnsList).toEqual([
      { id: 'origin', name: 'origin' },
      { id: 'itemType', name: 'Item Type' },
    ]);
    expect(component.activeColumnsList).toEqual([{ id: 'count', name: 'count' }]);
    expect(component.fixedActiveColumnsList).toEqual([]);
  });

  it('should move column to inactive list and remove from draggable list when deactivating a draggable visible item', () => {
    component.inactiveColumnsList = [{ id: 'origin', name: 'origin' }];
    component.activeColumnsList = [
      { id: 'itemType', name: 'Item Type' },
      { id: 'count', name: 'count' },
    ];
    component.draggableActiveColumnsList = [{ id: 'count', name: 'count' }];

    component.deactivateColumn('count');
    expect(component.inactiveColumnsList).toEqual([
      { id: 'origin', name: 'origin' },
      { id: 'count', name: 'count' },
    ]);
    expect(component.activeColumnsList).toEqual([{ id: 'itemType', name: 'Item Type' }]);
    expect(component.draggableActiveColumnsList).toEqual([]);
  });

  it('should not deactivate the last remaining active column', () => {
    component.inactiveColumnsList = [{ id: 'origin', name: 'origin' }];
    component.activeColumnsList = [{ id: 'itemType', name: 'Item Type' }];

    component.deactivateColumn('itemType');
    expect(component.inactiveColumnsList).toEqual([{ id: 'origin', name: 'origin' }]);
    expect(component.activeColumnsList).toEqual([{ id: 'itemType', name: 'Item Type' }]);
  });

  it('should emit column configuration when apply changes button is clicked', () => {
    component.activeColumnsList = [{ id: 'itemType', name: 'Item Type' } as PropertyInfo];
    let applyChangesSpy = jest.spyOn(component.columnConfigApplied, 'emit');
    component.applyColumnChanges();

    expect(applyChangesSpy).toHaveBeenCalledWith([
      {
        id: 'itemType',
        name: 'Item Type',
      },
    ]);
  });

  describe('updateColumnOrder', () => {
    it('should update active columns by combining fixed and reordered columns', () => {
      component.activeColumnsList = [{ id: 'itemType', name: 'Item Type' }];
      component.fixedActiveColumnsList = [{ id: 'itemType2', name: 'Item Type 2' }];

      component.updateColumnOrder([
        { id: 'itemType', name: 'Item Type' },
        { id: 'origin', name: 'origin' },
      ]);

      expect(component.activeColumnsList).toEqual([
        { id: 'itemType2', name: 'Item Type 2' },
        { id: 'itemType', name: 'Item Type' },
        { id: 'origin', name: 'origin' },
      ]);
    });

    it('should update draggableActiveColumnsList with the provided columns when updateColumnOrder is called', () => {
      // Arrange
      const newOrder: PropertyInfo[] = [
        { id: 'origin', name: 'origin' } as PropertyInfo,
        { id: 'count', name: 'count' } as PropertyInfo,
      ];

      // Act
      component.updateColumnOrder(newOrder);

      // Assert
      expect(component.draggableActiveColumnsList).toEqual(newOrder);
    });

    it('should result in only fixed columns in activeColumnsList when empty array is provided', () => {
      // Arrange
      component.fixedActiveColumnsList = [
        { id: 'itemType', name: 'Item Type' } as PropertyInfo,
        { id: 'itemDescription', name: 'Item Description' } as PropertyInfo,
      ];

      // Act
      component.updateColumnOrder([]);

      // Assert
      expect(component.activeColumnsList).toEqual([
        { id: 'itemType', name: 'Item Type' },
        { id: 'itemDescription', name: 'Item Description' },
      ]);
      expect(component.draggableActiveColumnsList).toEqual([]);
    });

    it('should result in only provided columns in activeColumnsList when fixedActiveColumnsList is empty', () => {
      // Arrange
      component.fixedActiveColumnsList = [];
      const reorderedColumns: PropertyInfo[] = [
        { id: 'origin', name: 'origin' } as PropertyInfo,
        { id: 'count', name: 'count' } as PropertyInfo,
      ];

      // Act
      component.updateColumnOrder(reorderedColumns);

      // Assert
      expect(component.activeColumnsList).toEqual(reorderedColumns);
    });

    it('should create a new array reference for activeColumnsList when updateColumnOrder is called', () => {
      // Arrange
      const originalRef = component.activeColumnsList;

      // Act
      component.updateColumnOrder([{ id: 'origin', name: 'origin' } as PropertyInfo]);

      // Assert
      expect(component.activeColumnsList).not.toBe(originalRef);
    });
  });

  it('should update column visibility state when toggleColumnVisibility is called', () => {
    const property = { id: 'col1', name: 'Column 1', isHidden: false } as PropertyInfo;
    component.activeColumnsList = [property];

    component.toggleColumnVisibility({ id: 'col1', name: 'Column 1', isHidden: true } as PropertyInfo);

    expect(component.activeColumnsList[0].isHidden).toEqual(true);
  });

  describe('LC_3DQTO_CustomProperties Feature Flag', () => {
    it('should show custom properties button when LC_3DQTO_CustomProperties feature flag is enabled', () => {
      hasCustomPropertiesFeatureFlag = true;
      fixture = TestBed.createComponent(ManagePropertyContainerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isCustomPropertiesEnabled()).toEqual(true);
    });

    it('should hide custom properties button when LC_3DQTO_CustomProperties feature flag is disabled', () => {
      hasCustomPropertiesFeatureFlag = false;
      fixture = TestBed.createComponent(ManagePropertyContainerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isCustomPropertiesEnabled()).toEqual(false);
    });
  });

  describe('applyFilterSelection', () => {
    beforeEach(() => {
      // Setup test data
      component.originalInactiveColumnsList = [
        { id: 'col1', modelId: 'm1', setName: 'Set1' } as PropertyInfo,
        { id: 'col2', modelId: 'm1', setName: 'Set2' } as PropertyInfo,
        { id: 'col3', modelId: 'm2', setName: 'Set1' } as PropertyInfo,
      ];
      component.inactiveColumnsList = [...component.originalInactiveColumnsList];
    });

    it('should update property set selection when event type is PropertySets', () => {
      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.PropertySets,
        items: [
          { id: 'Set3', name: 'Set3', selected: true },
          { id: 'Set4', name: 'Set4', selected: true },
        ],
      };

      jest.spyOn<any, any>(component, 'buildPropertySetOptions');
      jest.spyOn<any, any>(component, 'applyFiltersToColumns');

      component.applyFilterSelection(event);

      expect(component['currentPropertySetSelection'].size).toEqual(2);
      expect(component['currentPropertySetSelection'].has('Set3')).toEqual(true);
      expect(component['currentPropertySetSelection'].has('Set4')).toEqual(true);
      expect(component['applyFiltersToColumns']).toHaveBeenCalled();
      expect(component['buildPropertySetOptions']).not.toHaveBeenCalled();
    });

    it('should update property type selection without rebuilding property sets', () => {
      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.PropertyTypes,
        items: [
          { id: 'quantityProperties', name: 'quantityProperties', selected: true },
          { id: 'descriptiveProperties', name: 'descriptiveProperties', selected: true },
        ],
      };

      // Track initial property sets state
      const initialPropertySets = [...component.propertySetsList];

      component.applyFilterSelection(event);

      // Verify property type selection was updated
      expect(component['currentPropertyTypeSelection'].size).toEqual(2);
      expect(component['currentPropertyTypeSelection'].has('quantityProperties')).toEqual(true);
      expect(component['currentPropertyTypeSelection'].has('descriptiveProperties')).toEqual(true);

      // Verify property sets were NOT rebuilt (they should remain unchanged)
      expect(component.propertySetsList).toEqual(initialPropertySets);
    });

    it('should show all columns when both property types are selected', () => {
      component.inactiveColumnsList = [
        { id: 'col1', modelId: 'm1', setName: 'Set1', type: 1 } as PropertyInfo, // LengthMeasure (quantitative)
        { id: 'col2', modelId: 'm2', setName: 'Set1', type: 2 } as PropertyInfo, // AreaMeasure (quantitative)
        { id: 'col3', modelId: 'm1', setName: 'Set1', type: 5 } as PropertyInfo, // String (descriptive)
        { id: 'col4', modelId: 'm1', setName: 'Set1', type: 10 } as PropertyInfo, // Boolean (descriptive)
      ];
      component.filteredInactiveColumnsList = [...component.inactiveColumnsList];

      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.PropertyTypes,
        items: [
          { id: 'quantityProperties', name: 'quantityProperties', selected: true },
          { id: 'descriptiveProperties', name: 'descriptiveProperties', selected: true },
        ],
      };

      component.applyFilterSelection(event);

      // All columns should be visible when both types are selected
      expect(component.filteredInactiveColumnsList).toHaveLength(4);
      expect(component.filteredInactiveColumnsList.map((col) => col.id)).toEqual(['col1', 'col2', 'col3', 'col4']);
    });

    it('should show only quantity properties when quantityProperties is selected alone', () => {
      component.inactiveColumnsList = [
        { id: 'col1', modelId: 'm1', setName: 'Set1', type: 0 } as PropertyInfo, // LengthMeasure (quantitative)
        { id: 'col2', modelId: 'm2', setName: 'Set1', type: 1 } as PropertyInfo, // AreaMeasure (quantitative)
        { id: 'col3', modelId: 'm1', setName: 'Set1', type: 2 } as PropertyInfo, // VolumeMeasure (quantitative)
        { id: 'col4', modelId: 'm2', setName: 'Set1', type: 5 } as PropertyInfo, // String (descriptive)
        { id: 'col5', modelId: 'm1', setName: 'Set1', type: 8 } as PropertyInfo,
      ];
      component.filteredInactiveColumnsList = [...component.inactiveColumnsList];

      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.PropertyTypes,
        items: [{ id: 'quantityProperties', name: 'quantityProperties', selected: true }],
      };

      component.applyFilterSelection(event);

      // Only quantity properties should be visible
      expect(component.filteredInactiveColumnsList).toHaveLength(3);
      expect(component.filteredInactiveColumnsList.map((col) => col.id)).toEqual(['col1', 'col2', 'col3']);
    });

    it('should show only descriptive properties when descriptiveProperties is selected alone', () => {
      component.inactiveColumnsList = [
        { id: 'col1', modelId: 'm1', setName: 'Set1', type: 1 } as PropertyInfo, // LengthMeasure (quantitative)
        { id: 'col2', modelId: 'm2', setName: 'Set1', type: 2 } as PropertyInfo, // AreaMeasure (quantitative)
        { id: 'col3', modelId: 'm1', setName: 'Set1', type: 5 } as PropertyInfo, // String (descriptive)
        { id: 'col4', modelId: 'm2', setName: 'Set1', type: 10 } as PropertyInfo,
        { id: 'col5', modelId: 'm1', setName: 'Set1', type: 7 } as PropertyInfo,
      ];
      component.filteredInactiveColumnsList = [...component.inactiveColumnsList];

      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.PropertyTypes,
        items: [{ id: 'descriptiveProperties', name: 'descriptiveProperties', selected: true }],
      };

      component.applyFilterSelection(event);

      // Only descriptive (non-quantitative) properties should be visible
      expect(component.filteredInactiveColumnsList).toHaveLength(3);
      expect(component.filteredInactiveColumnsList.map((col) => col.id)).toEqual(['col3', 'col4', 'col5']);
    });

    it('should update model selection and rebuild property sets when model selection changes', () => {
      component['currentPropertySetSelection'] = new Set(['Set1', 'Set2']);
      component['currentPropertyTypeSelection'] = new Set(['quantityProperties']);
      component.propertyTypesList = [
        { id: 'quantityProperties', name: 'quantityProperties', selected: true },
        { id: 'descriptiveProperties', name: 'descriptiveProperties', selected: true },
      ];

      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.Models,
        items: [{ id: 'm1', name: 'Model 1', selected: true }],
      };

      jest.spyOn<any, any>(component, 'buildPropertySetOptions');
      jest.spyOn<any, any>(component, 'applyFiltersToColumns');

      component.applyFilterSelection(event);

      expect(component['currentModelSelection'].size).toEqual(1);
      expect(component['currentModelSelection'].has('m1')).toEqual(true);
      expect(component['applyFiltersToColumns']).toHaveBeenCalled();
      expect(component['buildPropertySetOptions']).toHaveBeenCalled();
      expect(component['currentPropertySetSelection'].size).toEqual(0);
      expect(component['currentPropertyTypeSelection'].size).toEqual(0);
    });

    it('should detect model selection change when size differs', () => {
      component['currentModelSelection'] = new Set(['m1']);

      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.Models,
        items: [
          { id: 'm1', name: 'Model 1', selected: true },
          { id: 'm2', name: 'Model 2', selected: true },
        ],
      };

      jest.spyOn<any, any>(component, 'buildPropertySetOptions');

      component.applyFilterSelection(event);

      expect(component['buildPropertySetOptions']).toHaveBeenCalled();
    });

    it('should detect model selection change when items differ', () => {
      component['currentModelSelection'] = new Set(['m1']);

      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.Models,
        items: [{ id: 'm2', name: 'Model 2', selected: true }],
      };

      jest.spyOn<any, any>(component, 'buildPropertySetOptions');

      component.applyFilterSelection(event);

      expect(component['buildPropertySetOptions']).toHaveBeenCalled();
    });

    it('should handle empty property set selection', () => {
      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.PropertySets,
        items: [],
      };

      jest.spyOn<any, any>(component, 'applyFiltersToColumns');

      component.applyFilterSelection(event);

      expect(component['currentPropertySetSelection'].size).toEqual(0);
      expect(component['applyFiltersToColumns']).toHaveBeenCalled();
    });

    it('should handle empty model selection', () => {
      component['currentModelSelection'] = new Set(['m1']);

      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.Models,
        items: [],
      };

      jest.spyOn<any, any>(component, 'buildPropertySetOptions');

      component.applyFilterSelection(event);

      expect(component['currentModelSelection'].size).toEqual(0);
      expect(component['buildPropertySetOptions']).toHaveBeenCalled();
    });
  });

  describe('buildPropertySetOptions', () => {
    beforeEach(() => {
      // Setup mock data
      component.originalInactiveColumnsList = [
        { id: 'col1', modelId: 'm1', setName: 'Dimensions' } as PropertyInfo,
        { id: 'col2', modelId: 'm1', setName: 'Materials' } as PropertyInfo,
        { id: 'col3', modelId: 'm2', setName: 'Dimensions' } as PropertyInfo,
        { id: 'col4', modelId: 'm2', setName: 'Structural' } as PropertyInfo,
        { id: 'col5', modelId: 'm1', setName: null } as PropertyInfo,
      ];
    });

    it('should build propertySetsList with unique setNames when no model selection', () => {
      component['currentModelSelection'] = new Set();

      component['buildPropertySetOptions']();

      expect(component.propertySetsList).toHaveLength(3);
      expect(component.propertySetsList).toEqual([
        { id: 'Dimensions', name: 'Dimensions', selected: true },
        { id: 'Materials', name: 'Materials', selected: true },
        { id: 'Structural', name: 'Structural', selected: true },
      ]);
    });

    it('should filter by current model selection before building property sets', () => {
      component['currentModelSelection'] = new Set(['m1']);

      component['buildPropertySetOptions']();

      expect(component.propertySetsList).toHaveLength(2);
      expect(component.propertySetsList).toEqual([
        { id: 'Dimensions', name: 'Dimensions', selected: true },
        { id: 'Materials', name: 'Materials', selected: true },
      ]);
    });

    it('should set propertySetsList to empty array when originalInactiveColumnsList is empty', () => {
      component.originalInactiveColumnsList = [];
      component['currentModelSelection'] = new Set();

      component['buildPropertySetOptions']();

      expect(component.propertySetsList).toEqual([]);
    });
  });

  describe('inline custom property editing', () => {
    it('should set isInlineEditInProgress to true when onAddCustomPropertyClick is called', () => {
      component.isInlineEditInProgress.set(false);
      component.onAddCustomPropertyClick();
      expect(component.isInlineEditInProgress()).toEqual(true);
    });

    it('should set isInlineEditInProgress to false when onInlineEditCancelled is called', () => {
      component.isInlineEditInProgress.set(true);
      component.onInlineEditCancelled();
      expect(component.isInlineEditInProgress()).toEqual(false);
    });

    it('should set isInlineEditInProgress to false when onInlineEditConfirmed is called', () => {
      component.isInlineEditInProgress.set(true);
      component.onInlineEditConfirmed({ name: 'Test Property', type: 1 });
      expect(component.isInlineEditInProgress()).toEqual(false);
    });
  });

  describe('onInlineEditConfirmed', () => {
    beforeEach(() => {
      component.fixedActiveColumnsList = [
        { id: 'itemType', name: 'Item Type' } as PropertyInfo,
        { id: 'itemDescription', name: 'Item Description' } as PropertyInfo,
      ];
      component.draggableActiveColumnsList = [{ id: 'existing', name: 'Existing Property' } as PropertyInfo];
      component.activeColumnsList = [
        { id: 'itemType', name: 'Item Type' } as PropertyInfo,
        { id: 'itemDescription', name: 'Item Description' } as PropertyInfo,
        { id: 'existing', name: 'Existing Property' } as PropertyInfo,
      ];
      component.isInlineEditInProgress.set(true);
    });

    it('should create PropertyInfo with correct properties when custom property is confirmed', () => {
      // Arrange
      const event = { name: 'Custom Field', type: 5 };

      // Act
      component.onInlineEditConfirmed(event);

      // Assert
      const addedProperty = component.draggableActiveColumnsList[component.draggableActiveColumnsList.length - 1];
      expect(addedProperty.id).toBeDefined();
      expect(addedProperty.name).toEqual('Custom Field');
      expect(addedProperty.type).toEqual(5);
      expect(addedProperty.isHidden).toEqual(false);
      expect(addedProperty.propertyOrigin).toEqual(PropertyOrigin.Custom);
      expect(addedProperty.activatedDate).toBeInstanceOf(Date);
    });

    it('should set isInlineEditInProgress signal to false after confirmation', () => {
      // Arrange
      const event = { name: 'Custom Field', type: 5 };
      expect(component.isInlineEditInProgress()).toEqual(true);

      // Act
      component.onInlineEditConfirmed(event);

      // Assert
      expect(component.isInlineEditInProgress()).toEqual(false);
    });

    it('should generate unique UUID for each custom property when confirmed', () => {
      // Arrange
      const event1 = { name: 'Custom Field 1', type: 5 };
      const event2 = { name: 'Custom Field 2', type: 0 };

      // Act
      component.onInlineEditConfirmed(event1);
      component.onInlineEditConfirmed(event2);

      // Assert
      const property1 = component.draggableActiveColumnsList[1];
      const property2 = component.draggableActiveColumnsList[2];
      expect(property1.id).toBeDefined();
      expect(property2.id).toBeDefined();
      expect(property1.id).not.toEqual(property2.id);
    });

    it('should handle LengthMeasure type custom property when confirmed', () => {
      // Arrange
      const event = { name: 'Custom Length', type: 0 };

      // Act
      component.onInlineEditConfirmed(event);

      // Assert
      const addedProperty = component.draggableActiveColumnsList[component.draggableActiveColumnsList.length - 1];
      expect(addedProperty.type).toEqual(0);
      expect(addedProperty.name).toEqual('Custom Length');
    });

    it('should handle AreaMeasure type custom property when confirmed', () => {
      // Arrange
      const event = { name: 'Custom Area', type: 1 };

      // Act
      component.onInlineEditConfirmed(event);

      // Assert
      const addedProperty = component.draggableActiveColumnsList[component.draggableActiveColumnsList.length - 1];
      expect(addedProperty.type).toEqual(1);
      expect(addedProperty.name).toEqual('Custom Area');
    });

    it('should handle VolumeMeasure type custom property when confirmed', () => {
      // Arrange
      const event = { name: 'Custom Volume', type: 2 };

      // Act
      component.onInlineEditConfirmed(event);

      // Assert
      const addedProperty = component.draggableActiveColumnsList[component.draggableActiveColumnsList.length - 1];
      expect(addedProperty.type).toEqual(2);
      expect(addedProperty.name).toEqual('Custom Volume');
    });

    it('should handle StringValue type custom property when confirmed', () => {
      // Arrange
      const event = { name: 'Custom Text', type: 5 };

      // Act
      component.onInlineEditConfirmed(event);

      // Assert
      const addedProperty = component.draggableActiveColumnsList[component.draggableActiveColumnsList.length - 1];
      expect(addedProperty.type).toEqual(5);
      expect(addedProperty.name).toEqual('Custom Text');
    });

    it('should maintain order with existing columns first then custom property', () => {
      // Arrange
      const event = { name: 'Custom Field', type: 5 };

      // Act
      component.onInlineEditConfirmed(event);

      // Assert
      expect(component.draggableActiveColumnsList).toHaveLength(2);
      expect(component.draggableActiveColumnsList[0].id).toEqual('existing');
      expect(component.draggableActiveColumnsList[1].name).toEqual('Custom Field');
    });

    it('should call scrollToBottom on draggableActiveList after confirming a custom property', () => {
      // Arrange
      const scrollToBottomSpy = jest.fn();
      (component as any).draggableActiveList = { scrollToBottom: scrollToBottomSpy } as any;
      const event = { name: 'New Property', type: 5 };

      // Act
      component.onInlineEditConfirmed(event);

      // Assert
      expect(scrollToBottomSpy).toHaveBeenCalledTimes(1);
    });

    it('should not throw when draggableActiveList is undefined and confirming a custom property', () => {
      // Arrange
      (component as any).draggableActiveList = undefined;
      const event = { name: 'New Property', type: 5 };

      // Act & Assert
      expect(() => component.onInlineEditConfirmed(event)).not.toThrow();
    });
  });

  describe('getExistingCustomPropertyNames', () => {
    it('should return only names of custom properties, not model properties', () => {
      component.activeColumnsList = [
        { id: 'itemType', name: 'Item Type', propertyOrigin: PropertyOrigin.Model3D } as PropertyInfo,
        { id: 'itemDescription', name: 'Item Description', propertyOrigin: PropertyOrigin.Model3D } as PropertyInfo,
        { id: 'custom-1', name: 'Haaris', propertyOrigin: PropertyOrigin.Custom } as PropertyInfo,
      ];

      expect(component.getExistingCustomPropertyNames()).toEqual(['Haaris']);
    });

    it('should not include model property names even if they are active', () => {
      component.activeColumnsList = [
        { id: 'material', name: 'Material', propertyOrigin: PropertyOrigin.Model3D } as PropertyInfo,
        { id: 'origin', name: 'Origin', propertyOrigin: PropertyOrigin.Model3D } as PropertyInfo,
      ];

      expect(component.getExistingCustomPropertyNames()).toEqual([]);
    });

    it('should return an empty array when activeColumnsList is empty', () => {
      component.activeColumnsList = [];

      expect(component.getExistingCustomPropertyNames()).toEqual([]);
    });

    it('should reflect in-session additions after onInlineEditConfirmed is called', () => {
      component.activeColumnsList = [
        { id: 'itemType', name: 'Item Type', propertyOrigin: PropertyOrigin.Model3D } as PropertyInfo,
        { id: 'itemDescription', name: 'Item Description', propertyOrigin: PropertyOrigin.Model3D } as PropertyInfo,
      ];
      component.fixedActiveColumnsList = [
        { id: 'itemType', name: 'Item Type', propertyOrigin: PropertyOrigin.Model3D } as PropertyInfo,
        { id: 'itemDescription', name: 'Item Description', propertyOrigin: PropertyOrigin.Model3D } as PropertyInfo,
      ];
      component.draggableActiveColumnsList = [];

      component.onInlineEditConfirmed({ name: 'Custom Prop', type: 5 });

      expect(component.getExistingCustomPropertyNames()).toContain('Custom Prop');
    });

    it('should return a new array reference on each call', () => {
      component.activeColumnsList = [
        { id: 'custom-1', name: 'Haaris', propertyOrigin: PropertyOrigin.Custom } as PropertyInfo,
      ];

      const ref1 = component.getExistingCustomPropertyNames();
      const ref2 = component.getExistingCustomPropertyNames();

      expect(ref1).not.toBe(ref2);
    });
  });

  describe('activateColumn scroll behaviour', () => {
    it('should call scrollToBottom when a non-fixed column is activated', () => {
      // Arrange
      const scrollToBottomSpy = jest.fn();
      (component as any).draggableActiveList = { scrollToBottom: scrollToBottomSpy } as any;
      component.inactiveColumnsList = [{ id: 'count', name: 'count' } as PropertyInfo];

      // Act
      component.activateColumn('count');

      // Assert
      expect(scrollToBottomSpy).toHaveBeenCalledTimes(1);
    });

    it('should NOT call scrollToBottom when a fixed column is activated', () => {
      // Arrange
      const scrollToBottomSpy = jest.fn();
      (component as any).draggableActiveList = { scrollToBottom: scrollToBottomSpy } as any;
      component.inactiveColumnsList = [{ id: 'itemType', name: 'Item Type' } as PropertyInfo];
      component.activeColumnsList = [{ id: 'itemDescription', name: 'Item Description' } as PropertyInfo];
      component.fixedActiveColumnsList = [];

      // Act
      component.activateColumn('itemType');

      // Assert
      expect(scrollToBottomSpy).not.toHaveBeenCalled();
    });

    it('should not throw when draggableActiveList is undefined and activating a non-fixed column', () => {
      // Arrange
      (component as any).draggableActiveList = undefined;
      component.inactiveColumnsList = [{ id: 'count', name: 'count' } as PropertyInfo];

      // Act & Assert
      expect(() => component.activateColumn('count')).not.toThrow();
    });
  });
});
