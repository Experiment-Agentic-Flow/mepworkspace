import { ComponentFixture, TestBed } from '@angular/core/testing';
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
      providers: [{ provide: ModelsFacade, useValue: modelsFacadeMock }],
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
    describe('when filtering by models', () => {
      it('should filter the inactive list from inactiveColumnsList based on selected models', () => {
      component.inactiveColumnsList = [
        { id: '1', name: 'Col 1', modelName: 'Model A', modelId: '123' },
        { id: '2', name: 'Col 2', modelName: 'Model B', modelId: '456' },
        { id: '3', name: 'Col 3', modelName: 'Model C', modelId: '789' },
      ];
      const event = {
        type: 'models' as const,
        items: [
          { id: '123', name: 'Model A', selected: true },
          { id: '456', name: 'Model B', selected: true },
        ],
      };
      component.applyFilterSelection(event);
      expect(component.filteredInactiveColumnsList).toEqual([
        { id: '1', name: 'Col 1', modelName: 'Model A', modelId: '123' },
        { id: '2', name: 'Col 2', modelName: 'Model B', modelId: '456' },
      ]);
    });

    it('should set inactiveColumnsList to all if all models match', () => {
      component.inactiveColumnsList = [
        { id: '1', name: 'Col 1', modelName: 'Model A', modelId: '123' },
        { id: '2', name: 'Col 2', modelName: 'Model B', modelId: '456' },
        { id: '3', name: 'Col 3', modelName: 'Model C', modelId: '789' },
      ];
      const event = {
        type: 'models' as const,
        items: [
          { id: '123', name: 'Model A', selected: true },
          { id: '456', name: 'Model B', selected: true },
          { id: '789', name: 'Model C', selected: true },
        ],
      };
      component.applyFilterSelection(event);
      expect(component.filteredInactiveColumnsList).toEqual([
        { id: '1', name: 'Col 1', modelName: 'Model A', modelId: '123' },
        { id: '2', name: 'Col 2', modelName: 'Model B', modelId: '456' },
        { id: '3', name: 'Col 3', modelName: 'Model C', modelId: '789' },
      ]);
    });

    it('should not filter inactiveColumnsList if no models are provided', () => {
      component.filteredInactiveColumnsList = [
        { id: '1', name: 'Col 1', modelName: 'Model A', modelId: '123' },
        { id: '2', name: 'Col 2', modelName: 'Model B', modelId: '456' },
      ];
      const event = {
        type: 'models' as const,
        items: [],
      };
      component.applyFilterSelection(event);
      expect(component.filteredInactiveColumnsList).toEqual([]);
    });
    })
    describe('global filter tracking', () => {
      beforeEach(() => {
        component.inactiveColumnsList = [
          { id: '1', name: 'Col 1', setName: 'SetA', modelId: '123' } as PropertyInfo,
          { id: '2', name: 'Col 2', setName: 'SetB', modelId: '456' } as PropertyInfo,
          { id: '3', name: 'Col 3', setName: 'SetA', modelId: '789' } as PropertyInfo,
          { id: '4', name: 'Col 4', setName: 'SetC', modelId: '123' } as PropertyInfo,
        ];
        component.filteredInactiveColumnsList = [...component.inactiveColumnsList];
        component['currentFilterSelection'] = new Set(); // Reset global state
      });
      describe('consecutive filter changes tracking', () => {
        it('should persist filter selection across consecutive PropertySets filter calls', () => {
          // First filter: Select SetA
          const firstEvent: FilterableItemSelectionEvent = {
            type: FilterCategoryType.PropertySets,
            items: [{ id: 'SetA', name: 'SetA', selected: true }],
          };
          component.applyFilterSelection(firstEvent);

          expect(component['currentFilterSelection']).toEqual(new Set(['SetA']));
          expect(component.filteredInactiveColumnsList.length).toBe(2);
          expect(component.filteredInactiveColumnsList).toEqual([
            { id: '1', name: 'Col 1', setName: 'SetA', modelId: '123' },
            { id: '3', name: 'Col 3', setName: 'SetA', modelId: '789' },
          ]);

          // Second filter: Change to SetB (should replace, not append)
          const secondEvent: FilterableItemSelectionEvent = {
            type: FilterCategoryType.PropertySets,
            items: [{ id: 'SetB', name: 'SetB', selected: true }],
          };
          component.applyFilterSelection(secondEvent);

          expect(component['currentFilterSelection']).toEqual(new Set(['SetB']));
          expect(component.filteredInactiveColumnsList.length).toBe(1);
          expect(component.filteredInactiveColumnsList).toEqual([
            { id: '2', name: 'Col 2', setName: 'SetB', modelId: '456' },
          ]);
          expect(component.filteredInactiveColumnsList[0].setName).toBe('SetB');
        });

        it('should handle switching between PropertySets and Models filters', () => {
          // First: Filter by PropertySets
          const propertySetsEvent: FilterableItemSelectionEvent = {
            type: FilterCategoryType.PropertySets,
            items: [{ id: 'SetA', name: 'SetA', selected: true }],
          };
          component.applyFilterSelection(propertySetsEvent);

          expect(component['currentFilterSelection']).toEqual(new Set(['SetA']));

          // Then: Switch to Models filter (should replace PropertySets selection)
          const modelsEvent: FilterableItemSelectionEvent = {
            type: FilterCategoryType.Models,
            items: [{ id: '123', name: 'Model 1', selected: true }],
          };
          component.applyFilterSelection(modelsEvent);

          expect(component['currentFilterSelection']).toEqual(new Set(['123']));
          expect(component.filteredInactiveColumnsList.length).toBe(2);
        });
      });
    });

    it('should rebuild property sets after filtering by models', () => {
      component.inactiveColumnsList = [
        { id: '1', name: 'Col 1', setName: 'SetA', modelId: '123' } as PropertyInfo,
        { id: '2', name: 'Col 2', setName: 'SetB', modelId: '456' } as PropertyInfo,
      ];

      const buildSpy = jest.spyOn(component as any, 'buildPropertySetOptions');

      const event = {
        type: 'models' as const,
        items: [{ id: '123', name: 'Model A', selected: true }],
      };
      component.applyFilterSelection(event);

      expect(buildSpy).toHaveBeenCalled();
    });
  });

  describe('buildPropertySetOptions', () => {
    it('should build propertySetsList from unique setNames', () => {
      // Arrange
      const mockColumns: PropertyInfo[] = [
        { id: 'col1', setName: 'SetA', modelId: 'model1' } as PropertyInfo,
        { id: 'col2', setName: 'SetB', modelId: 'model1' } as PropertyInfo,
        { id: 'col3', setName: 'SetA', modelId: 'model2' } as PropertyInfo,
      ];
      component.filteredInactiveColumnsList = mockColumns;

      // Act
      component['buildPropertySetOptions']();

      // Assert
      expect(component.propertySetsList).toHaveLength(2);
      expect(component.propertySetsList).toEqual([
        { id: 'SetA', name: 'SetA', selected: true },
        { id: 'SetB', name: 'SetB', selected: true },
      ]);
    });
  });

  it('should set propertySetsList to empty array when filteredInactiveColumnsList is empty', () => {
    // Arrange
    component.filteredInactiveColumnsList = [];

    // Act
    component['buildPropertySetOptions']();

    // Assert
    expect(component.propertySetsList).toEqual([]);
  });
});
