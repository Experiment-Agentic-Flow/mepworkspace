import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ManagePropertyContainerComponent } from './manage-property-container.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { DxScrollViewComponent, DxTooltipComponent } from 'devextreme-angular';
import { ManagePropertyRowComponent } from '../manage-property-row/manage-property-row.component';
import { Model3D, PropertyInfo } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { of } from 'rxjs';
import { FilterableItemSelectionEvent, FilterCategoryType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('ManagePropertyContainerComponent', () => {
  let component: ManagePropertyContainerComponent;
  let fixture: ComponentFixture<ManagePropertyContainerComponent>;
  let modelsFacadeMock: Partial<ModelsFacade>;

  beforeEach(async () => {
    modelsFacadeMock = {
      models$: of([{ id: '1', name: 'Model 1' } as Model3D, { id: '2', name: 'Model 2' } as Model3D]),
    };
    await TestBed.configureTestingModule({
      declarations: [
        ManagePropertyContainerComponent,
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
        MockComponent(DxScrollViewComponent),
        MockComponent(DxTooltipComponent),
        MockComponent(ManagePropertyRowComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: ModelsFacade, useValue: modelsFacadeMock },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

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

  it('should update column visibility state when handleColumnVisibilityChange is called', () => {
    const property = { name: 'Column 1', isHidden: false } as PropertyInfo;
    component.activeColumnsList = [property];

    component.toggleColumnVisibility({ name: 'Column 1', isHidden: true } as PropertyInfo);

    expect(component.activeColumnsList[0].isHidden).toBe(true);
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

      expect(component['currentPropertySetSelection'].size).toBe(2);
      expect(component['currentPropertySetSelection'].has('Set3')).toBe(true);
      expect(component['currentPropertySetSelection'].has('Set4')).toBe(true);
      expect(component['applyFiltersToColumns']).toHaveBeenCalled();
      expect(component['buildPropertySetOptions']).not.toHaveBeenCalled();
    });



    it('should update model selection and rebuild property sets when model selection changes', () => {
      component['currentPropertySetSelection'] = new Set(['Set1', 'Set2']);
      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.Models,
        items: [{ id: 'm1', name: 'Model 1', selected: true }],
      };

      jest.spyOn<any, any>(component, 'buildPropertySetOptions');
      jest.spyOn<any, any>(component, 'applyFiltersToColumns');

      component.applyFilterSelection(event);

      expect(component['currentModelSelection'].size).toBe(1);
      expect(component['currentModelSelection'].has('m1')).toBe(true);
      expect(component['applyFiltersToColumns']).toHaveBeenCalled();
      expect(component['buildPropertySetOptions']).toHaveBeenCalled();
      expect(component['currentPropertySetSelection'].size).toBe(0);
    });

    it('should detect model selection change when size differs', () => {
      component['currentModelSelection'] = new Set(['m1']);

      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.Models,
        items: [
          { id: 'm1', name: 'Model 1', selected: true },
          { id: 'm2', name: 'Model 2', selected: true }
        ]
      };

      jest.spyOn<any, any>(component, 'buildPropertySetOptions');

      component.applyFilterSelection(event);

      expect(component['buildPropertySetOptions']).toHaveBeenCalled();
    });

    it('should detect model selection change when items differ', () => {
      component['currentModelSelection'] = new Set(['m1']);

      const event: FilterableItemSelectionEvent = {
        type: FilterCategoryType.Models,
        items: [
          { id: 'm2', name: 'Model 2', selected: true }
        ]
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

      expect(component['currentPropertySetSelection'].size).toBe(0);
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

      expect(component['currentModelSelection'].size).toBe(0);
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
});
