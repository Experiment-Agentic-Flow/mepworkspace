import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, SimpleChange } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { ManagePropertyRowComponent } from './manage-property-row.component';
import { MultiSelectDropdownComponent } from '../multi-select-dropdown/multi-select-dropdown.component';
import { QueryList } from '@angular/core';
import { PropertyInfo, PropertyOrigin, PropertyType } from '@hcworkspace/livecount/models/model';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockModule, ngMocks } from 'ng-mocks';
import { CommonModule } from '@angular/common';
import { DxListModule, DxScrollViewModule, DxTooltipModule, DxTemplateDirective } from 'devextreme-angular';

describe('ManagePropertyRowComponent', () => {
  let component: ManagePropertyRowComponent;
  let fixture: ComponentFixture<ManagePropertyRowComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        ManagePropertyRowComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    })
      .overrideComponent(ManagePropertyRowComponent, {
        set: {
          imports: [
            CommonModule,
            TranslocoModule,
            MockModule(DxListModule),
            MockModule(DxScrollViewModule),
            MockModule(DxTooltipModule),
            MockComponent(MultiSelectDropdownComponent),
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ManagePropertyRowComponent);
    component = fixture.componentInstance;
    component.dataSource = [{ id: 'property,pset', name: 'Property,Pset' }];
    fixture.detectChanges();
  });

  it('should create component successfully', () => {
    expect(component).toBeTruthy();
  });

  describe('disableListScrolling', () => {
    it('should keep dx-list scrolling enabled by default', () => {
      const dxListEl = fixture.debugElement.query(By.css('dx-list'));
      expect(dxListEl.componentInstance.scrollingEnabled).toBe(true);
    });

    it('should disable dx-list scrolling when disableListScrolling is true', () => {
      component.disableListScrolling = true;
      fixture.detectChanges();

      const dxListEl = fixture.debugElement.query(By.css('dx-list'));
      expect(dxListEl.componentInstance.scrollingEnabled).toBe(false);
    });
  });

  describe('handleDropdownOpen', () => {
    let mockDropdown1: MultiSelectDropdownComponent;
    let mockDropdown2: MultiSelectDropdownComponent;

    beforeEach(() => {
      // Create mock dropdown components
      mockDropdown1 = {
        dropdownOpen: false,
        close: jest.fn(),
      } as unknown as MultiSelectDropdownComponent;

      mockDropdown2 = {
        dropdownOpen: true,
        close: jest.fn(),
      } as unknown as MultiSelectDropdownComponent;

      // Mock the QueryList
      component.dropdowns = {
        forEach: jest.fn((callback) => {
          [mockDropdown1, mockDropdown2].forEach(callback);
        }),
      } as unknown as QueryList<MultiSelectDropdownComponent>;
    });

    it('should close all other open dropdowns except the opened one', () => {
      component.handleDropdownOpen(mockDropdown1);

      expect(mockDropdown1.close).not.toHaveBeenCalled();
      expect(mockDropdown2.close).toHaveBeenCalledTimes(1);
    });

    it('should not close dropdowns that are already closed', () => {
      mockDropdown2.dropdownOpen = false;

      component.handleDropdownOpen(mockDropdown1);

      expect(mockDropdown1.close).not.toHaveBeenCalled();
      expect(mockDropdown2.close).not.toHaveBeenCalled();
    });
  });

  it('should emit item ID through itemStateChanged when notifyItemStateChange is called', () => {
    const itemStateChangedSpy = jest.spyOn(component.itemStateChanged, 'emit');
    component.emitItemStateChange('itemType');

    expect(itemStateChangedSpy).toHaveBeenCalledWith('itemType');
  });

  it('should capture correct item from source array during drag start', () => {
    const dragStartEvent = { itemData: undefined, fromData: ['item1', 'item2'], fromIndex: 0 };
    component.captureItemForDrag(dragStartEvent as any);

    expect(dragStartEvent.itemData).toBe('item1');
  });

  it('should insert dragged item at specified position in target array', () => {
    const addEvent = { itemData: 'item1', toData: ['item2', 'item3'], toIndex: 1 };
    component.insertItemAtPosition(addEvent as any);

    expect(addEvent.toData).toEqual(['item2', 'item1', 'item3']);
  });

  it('should remove item from source array at specified index', () => {
    const removeEvent = { fromData: ['item1', 'item2', 'item3'], fromIndex: 1 };
    component.removeItemFromSource(removeEvent as any);

    expect(removeEvent.fromData).toEqual(['item1', 'item3']);
  });

  it('should update arrays and emit reorderedColumns when column reordering occurs', () => {
    component.allowItemReordering = true;
    fixture.detectChanges();
    const reorderEvent = {
      itemData: 'item2',
      fromData: ['item1', 'item2', 'item3'],
      fromIndex: 1,
      toData: ['item4', 'item5'],
      toIndex: 1,
    };
    const reorderedColumnsSpy = jest.spyOn(component.columnsReordered, 'emit');
    const draggingEl = fixture.debugElement.query(By.css('dxo-list-item-dragging'));
    draggingEl.componentInstance.onReorder(reorderEvent);

    expect(reorderEvent.toData).toEqual(['item4', 'item2', 'item5']);
    expect(reorderedColumnsSpy).toHaveBeenCalledWith([{ id: 'property,pset', name: 'Property,Pset' }]);
  });

  it('should toggle column visibility and emit updated property state', () => {
    const property = { id: 'property1', name: 'Property 1', isHidden: false };
    const columnVisibilityChangedSpy = jest.spyOn(component.columnVisibilityChanged, 'emit');

    component.toggleColumnVisibility(property);

    expect(property.isHidden).toBe(true);
    expect(columnVisibilityChangedSpy).toHaveBeenCalledWith(property);

    component.toggleColumnVisibility(property);

    expect(property.isHidden).toBe(false);
    expect(columnVisibilityChangedSpy).toHaveBeenCalledWith(property);
  });

  it('should emit filterSelectionApplied with models when handleSelectionApplied is called', () => {
    const models = [
      { id: '1', name: 'Model 1', selected: true },
      { id: '2', name: 'Model 2', selected: false },
    ];
    const emitSpy = jest.spyOn(component.filterSelectionApplied, 'emit');
    component.handleSelectionApplied(models);
    expect(emitSpy).toHaveBeenCalledWith(models);
  });

  describe('custom property display configuration', () => {
    it('should contain the expected quantity property types', () => {
      expect(component.quantityTypes).toEqual([
        PropertyType.LengthMeasure,
        PropertyType.AreaMeasure,
        PropertyType.VolumeMeasure,
        PropertyType.Number,
        PropertyType.Count,
      ]);
    });
  });

  describe('DOM & Template Interaction Tests', () => {
    const renderItemTemplate = (item: PropertyInfo): void => {
      fixture.detectChanges();
      const itemTemplate = ngMocks.findInstances(DxTemplateDirective).find((t) => t.dxTemplateOf === 'item');
      ngMocks.render(itemTemplate, itemTemplate, item);
      fixture.detectChanges();
    };

    describe('Custom Property Icon Rendering (Enum Fix)', () => {
      it('should render custom property icon when propertyOrigin is Custom', () => {
        // Arrange
        const item = { id: 'p1', name: 'Custom Property', propertyOrigin: PropertyOrigin.Custom } as PropertyInfo;
        component.dataSource = [item];
        component.isActiveList = false;

        // Act
        renderItemTemplate(item);

        // Assert
        const customIconEl = fixture.debugElement.query(By.css('.custom-property-icon'));
        expect(customIconEl).not.toBeNull();

        const iconText = customIconEl.nativeElement.querySelector('i').textContent.trim();
        expect(iconText).toBe('person');
      });

      it('should NOT render custom property icon when propertyOrigin is Model3D', () => {
        // Arrange
        const item = { id: 'p2', name: 'Model Property', propertyOrigin: PropertyOrigin.Model3D } as PropertyInfo;
        component.dataSource = [item];
        component.isActiveList = false;

        // Act
        renderItemTemplate(item);

        // Assert
        const customIconEl = fixture.debugElement.query(By.css('.custom-property-icon'));
        expect(customIconEl).toBeNull();
      });

      it('should NOT render custom property icon when propertyOrigin is Merged', () => {
        // Arrange
        const item = { id: 'p3', name: 'Merged Property', propertyOrigin: PropertyOrigin.Merged } as PropertyInfo;
        component.dataSource = [item];
        component.isActiveList = false;

        // Act
        renderItemTemplate(item);

        // Assert
        const customIconEl = fixture.debugElement.query(By.css('.custom-property-icon'));
        expect(customIconEl).toBeNull();
      });

      it('should NOT render custom property icon when propertyOrigin is undefined', () => {
        // Arrange
        const item = { id: 'p4', name: 'Legacy Property' } as PropertyInfo;
        component.dataSource = [item];
        component.isActiveList = false;

        // Act
        renderItemTemplate(item);

        // Assert
        const customIconEl = fixture.debugElement.query(By.css('.custom-property-icon'));
        expect(customIconEl).toBeNull();
      });
    });

    describe('Hide Column Checkbox Interaction', () => {
      it('should render hide column checkbox when showHideColumnCheckbox is true', () => {
        // Arrange
        const item = { id: 'p1', name: 'Prop 1', isHidden: false } as PropertyInfo;
        component.showHideColumnCheckbox = true;
        component.dataSource = [item];

        // Act
        renderItemTemplate(item);

        // Assert
        const checkboxContainer = fixture.debugElement.query(By.css('.checkbox-container'));
        expect(checkboxContainer).not.toBeNull();
      });

      it('should NOT render hide column checkbox when showHideColumnCheckbox is false', () => {
        // Arrange
        const item = { id: 'p1', name: 'Prop 1', isHidden: false } as PropertyInfo;
        component.showHideColumnCheckbox = false;
        component.dataSource = [item];

        // Act
        renderItemTemplate(item);

        // Assert
        const checkboxContainer = fixture.debugElement.query(By.css('.checkbox-container'));
        expect(checkboxContainer).toBeNull();
      });

      it('should trigger toggleColumnVisibility when checkbox is clicked in DOM', () => {
        // Arrange
        const toggleSpy = jest.spyOn(component, 'toggleColumnVisibility');
        const item = { id: 'p1', name: 'Prop 1', isHidden: false } as PropertyInfo;
        component.showHideColumnCheckbox = true;
        component.dataSource = [item];
        renderItemTemplate(item);

        // Act
        const checkboxEl = fixture.debugElement.query(By.css(`#hideColumn-${item.id}`));
        checkboxEl.triggerEventHandler('click', null);

        // Assert
        expect(toggleSpy).toHaveBeenCalledWith(item);
      });

      it('should apply "always-visible" class when item.isHidden is true', () => {
        // Arrange
        const item = { id: 'p1', name: 'Prop 1', isHidden: true } as PropertyInfo;
        component.showHideColumnCheckbox = true;
        component.dataSource = [item];

        // Act
        renderItemTemplate(item);

        // Assert
        const checkboxContainer = fixture.debugElement.query(By.css('.checkbox-container'));
        expect(checkboxContainer.classes['always-visible']).toBe(true);
      });
    });

    describe('hidden-property styling', () => {
      it('should apply hidden-property class when item.isHidden, isActiveList and showHideColumnCheckbox are all true', () => {
        // Arrange
        const item = { id: 'p1', name: 'Prop 1', isHidden: true } as PropertyInfo;
        component.isActiveList = true;
        component.showHideColumnCheckbox = true;
        component.dataSource = [item];

        // Act
        renderItemTemplate(item);

        // Assert
        const nameEl = fixture.debugElement.query(By.css('.property-name-text'));
        expect(nameEl.classes['hidden-property']).toBe(true);
      });

      it('should NOT apply hidden-property class when showHideColumnCheckbox is false (e.g. merge conflict resolution)', () => {
        // Arrange
        const item = { id: 'p1', name: 'Prop 1', isHidden: true } as PropertyInfo;
        component.isActiveList = true;
        component.showHideColumnCheckbox = false;
        component.dataSource = [item];

        // Act
        renderItemTemplate(item);

        // Assert
        const nameEl = fixture.debugElement.query(By.css('.property-name-text'));
        expect(nameEl.classes['hidden-property']).toBeFalsy();
      });

      it('should NOT apply hidden-property class when item.isHidden is false', () => {
        // Arrange
        const item = { id: 'p1', name: 'Prop 1', isHidden: false } as PropertyInfo;
        component.isActiveList = true;
        component.showHideColumnCheckbox = true;
        component.dataSource = [item];

        // Act
        renderItemTemplate(item);

        // Assert
        const nameEl = fixture.debugElement.query(By.css('.property-name-text'));
        expect(nameEl.classes['hidden-property']).toBeFalsy();
      });

      it('should NOT apply hidden-property class when isActiveList is false', () => {
        // Arrange
        const item = { id: 'p1', name: 'Prop 1', isHidden: true } as PropertyInfo;
        component.isActiveList = false;
        component.showHideColumnCheckbox = true;
        component.dataSource = [item];

        // Act
        renderItemTemplate(item);

        // Assert
        const nameEl = fixture.debugElement.query(By.css('.property-name-text'));
        expect(nameEl.classes['hidden-property']).toBeFalsy();
      });
    });
  });

  describe('isCustomProperty', () => {
    it('should return true when propertyOrigin is Custom', () => {
      // Arrange
      const property = { id: 'p1', name: 'Prop 1', propertyOrigin: PropertyOrigin.Custom } as PropertyInfo;

      // Act
      const result = component.isCustomProperty(property);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false when propertyOrigin is Model3D', () => {
      // Arrange
      const property = { id: 'p1', name: 'Prop 1', propertyOrigin: PropertyOrigin.Model3D } as PropertyInfo;

      // Act
      const result = component.isCustomProperty(property);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when propertyOrigin is Merged', () => {
      // Arrange
      const property = { id: 'p1', name: 'Prop 1', propertyOrigin: PropertyOrigin.Merged } as PropertyInfo;

      // Act
      const result = component.isCustomProperty(property);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when propertyOrigin is undefined', () => {
      // Arrange
      const property = { id: 'p1', name: 'Prop 1' } as PropertyInfo;

      // Act
      const result = component.isCustomProperty(property);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('ngOnChanges', () => {
    it('should set listDataSource to a DataSource with paginate false when isActiveList is true', () => {
      // Arrange
      const data: PropertyInfo[] = [{ id: 'p1', name: 'Prop 1' } as PropertyInfo];
      component.isActiveList = true;
      component.dataSource = data;

      // Act
      component.ngOnChanges({ dataSource: new SimpleChange(null, data, true) });

      // Assert
      expect(component.listDataSource).toBeInstanceOf(DataSource);
    });

    it('should set listDataSource to the raw array when isActiveList is false', () => {
      // Arrange
      const data: PropertyInfo[] = [{ id: 'p1', name: 'Prop 1' } as PropertyInfo];
      component.isActiveList = false;
      component.dataSource = data;

      // Act
      component.ngOnChanges({ dataSource: new SimpleChange(null, data, true) });

      // Assert
      expect(component.listDataSource).toBe(data);
    });

    it('should update listDataSource when isActiveList input changes', () => {
      // Arrange
      const data: PropertyInfo[] = [{ id: 'p1', name: 'Prop 1' } as PropertyInfo];
      component.dataSource = data;
      component.isActiveList = true;

      // Act
      component.ngOnChanges({ isActiveList: new SimpleChange(false, true, false) });

      // Assert
      expect(component.listDataSource).toBeInstanceOf(DataSource);
    });

    it('should use empty array as store when dataSource is null and isActiveList is true', () => {
      // Arrange
      component.isActiveList = true;
      component.dataSource = null;

      // Act
      component.ngOnChanges({ dataSource: new SimpleChange(undefined, null, false) });

      // Assert
      expect(component.listDataSource).toBeInstanceOf(DataSource);
    });

    it('should not update listDataSource when an unrelated input changes', () => {
      // Arrange
      const data: PropertyInfo[] = [{ id: 'p1', name: 'Prop 1' } as PropertyInfo];
      component.isActiveList = false;
      component.dataSource = data;
      component.ngOnChanges({ dataSource: new SimpleChange(null, data, true) });
      const before = component.listDataSource;

      // Act
      component.ngOnChanges({ allowItemReordering: new SimpleChange(false, true, false) });

      // Assert
      expect(component.listDataSource).toBe(before);
    });

    it('should dispose existing DataSource before replacing it when dataSource input changes', () => {
      // Arrange
      const data: PropertyInfo[] = [{ id: 'p1', name: 'Prop 1' } as PropertyInfo];
      component.isActiveList = true;
      component.dataSource = data;
      component.ngOnChanges({ dataSource: new SimpleChange(null, data, true) });
      const existingDataSource = component.listDataSource as DataSource;
      const disposeSpy = jest.spyOn(existingDataSource, 'dispose');

      // Act
      component.ngOnChanges({ dataSource: new SimpleChange(data, data, false) });

      // Assert
      expect(disposeSpy).toHaveBeenCalledTimes(1);
      expect(component.listDataSource).toBeInstanceOf(DataSource);
      expect(component.listDataSource).not.toBe(existingDataSource);
    });

    it('should not call dispose when listDataSource is a plain array', () => {
      // Arrange
      const data: PropertyInfo[] = [{ id: 'p1', name: 'Prop 1' } as PropertyInfo];
      component.isActiveList = false;
      component.dataSource = data;
      component.ngOnChanges({ dataSource: new SimpleChange(null, data, true) });

      // Act & Assert — no dispose method on plain array, should not throw
      expect(() => component.ngOnChanges({ dataSource: new SimpleChange(data, data, false) })).not.toThrow();
      expect(component.listDataSource).toBe(data);
    });
  });

  describe('scrollToBottom', () => {
    it('should call scrollToItem with last index when dataSource has items', () => {
      // Arrange
      const scrollToItemSpy = jest.fn();
      component.dataSource = [
        { id: 'prop1', name: 'Prop 1' } as PropertyInfo,
        { id: 'prop2', name: 'Prop 2' } as PropertyInfo,
      ];
      (component as any).dxListComponent = { instance: { scrollToItem: scrollToItemSpy } } as any;

      // Act
      component.scrollToBottom();
      fixture.detectChanges();

      // Assert
      expect(scrollToItemSpy).toHaveBeenCalledWith(1);
    });

    it('should not call scrollToItem when dataSource is empty', () => {
      // Arrange
      const scrollToItemSpy = jest.fn();
      component.dataSource = [];
      (component as any).dxListComponent = { instance: { scrollToItem: scrollToItemSpy } } as any;

      // Act
      component.scrollToBottom();

      // Assert
      expect(scrollToItemSpy).not.toHaveBeenCalled();
    });

    it('should not throw when dxListComponent is undefined', () => {
      // Arrange
      component.dataSource = [{ id: 'prop1', name: 'Prop 1' } as PropertyInfo];
      (component as any).dxListComponent = undefined;

      // Act & Assert
      expect(() => {
        component.scrollToBottom();
        fixture.detectChanges();
      }).not.toThrow();
    });

    it('should not throw when dxListComponent instance is null', () => {
      // Arrange
      component.dataSource = [{ id: 'prop1', name: 'Prop 1' } as PropertyInfo];
      (component as any).dxListComponent = { instance: null };

      // Act & Assert
      expect(() => {
        component.scrollToBottom();
        fixture.detectChanges();
      }).not.toThrow();
    });
  });

  describe('handleColumnReordering scroll position preservation', () => {
    it('should capture scroll position before reorder and restore it after', () => {
      // Arrange
      const scrollTopSpy = jest.fn().mockReturnValue(150);
      const scrollToSpy = jest.fn();
      (component as any).dxListComponent = {
        instance: {
          scrollTop: scrollTopSpy,
          scrollTo: scrollToSpy,
        },
      } as any;
      component.allowItemReordering = true;
      fixture.detectChanges();
      const reorderEvent = {
        fromData: ['item1', 'item2', 'item3'],
        fromIndex: 1,
        toData: ['item1', 'item2', 'item3'],
        toIndex: 2,
      };

      // Act
      const draggingEl = fixture.debugElement.query(By.css('dxo-list-item-dragging'));
      draggingEl.componentInstance.onReorder(reorderEvent);
      fixture.detectChanges();

      // Assert
      expect(scrollTopSpy).toHaveBeenCalled();
      expect(scrollToSpy).toHaveBeenCalledWith(150);
    });

    it('should not restore scroll position when scrollTop returns undefined', () => {
      // Arrange
      const scrollTopSpy = jest.fn().mockReturnValue(undefined);
      const scrollToSpy = jest.fn();
      (component as any).dxListComponent = {
        instance: {
          scrollTop: scrollTopSpy,
          scrollTo: scrollToSpy,
        },
      } as any;
      component.allowItemReordering = true;
      fixture.detectChanges();
      const reorderEvent = {
        fromData: ['item1', 'item2'],
        fromIndex: 0,
        toData: ['item1', 'item2'],
        toIndex: 1,
      };

      // Act
      const draggingEl = fixture.debugElement.query(By.css('dxo-list-item-dragging'));
      draggingEl.componentInstance.onReorder(reorderEvent);
      fixture.detectChanges();

      // Assert
      expect(scrollTopSpy).toHaveBeenCalled();
      expect(scrollToSpy).not.toHaveBeenCalled();
    });

    it('should not restore scroll position when scrollTop returns null', () => {
      // Arrange
      const scrollTopSpy = jest.fn().mockReturnValue(null);
      const scrollToSpy = jest.fn();
      (component as any).dxListComponent = {
        instance: {
          scrollTop: scrollTopSpy,
          scrollTo: scrollToSpy,
        },
      } as any;
      component.allowItemReordering = true;
      fixture.detectChanges();
      const reorderEvent = {
        fromData: ['item1', 'item2'],
        fromIndex: 0,
        toData: ['item1', 'item2'],
        toIndex: 1,
      };

      // Act
      const draggingEl = fixture.debugElement.query(By.css('dxo-list-item-dragging'));
      draggingEl.componentInstance.onReorder(reorderEvent);
      fixture.detectChanges();

      // Assert
      expect(scrollTopSpy).toHaveBeenCalled();
      expect(scrollToSpy).not.toHaveBeenCalled();
    });

    it('should not throw when dxListComponent is undefined during reorder', () => {
      // Arrange
      (component as any).dxListComponent = undefined;
      component.allowItemReordering = true;
      fixture.detectChanges();
      const reorderEvent = {
        fromData: ['item1', 'item2'],
        fromIndex: 0,
        toData: ['item1', 'item2'],
        toIndex: 1,
      };
      const draggingEl = fixture.debugElement.query(By.css('dxo-list-item-dragging'));

      // Act & Assert
      expect(() => {
        draggingEl.componentInstance.onReorder(reorderEvent);
        fixture.detectChanges();
      }).not.toThrow();
    });

    it('should restore scroll position of 0 when list is scrolled to top', () => {
      // Arrange
      const scrollTopSpy = jest.fn().mockReturnValue(0);
      const scrollToSpy = jest.fn();
      (component as any).dxListComponent = {
        instance: {
          scrollTop: scrollTopSpy,
          scrollTo: scrollToSpy,
        },
      } as any;
      component.allowItemReordering = true;
      fixture.detectChanges();
      const reorderEvent = {
        fromData: ['item1', 'item2'],
        fromIndex: 0,
        toData: ['item1', 'item2'],
        toIndex: 1,
      };

      // Act
      const draggingEl = fixture.debugElement.query(By.css('dxo-list-item-dragging'));
      draggingEl.componentInstance.onReorder(reorderEvent);
      fixture.detectChanges();

      // Assert
      expect(scrollToSpy).toHaveBeenCalledWith(0);
    });
  });

  describe('restoreScrollPosition', () => {
    it('should call scrollTo with the provided scroll position', () => {
      // Arrange
      const scrollToSpy = jest.fn();
      (component as any).dxListComponent = {
        instance: { scrollTo: scrollToSpy },
      } as any;

      // Act
      (component as any).restoreScrollPosition(200);
      fixture.detectChanges();

      // Assert
      expect(scrollToSpy).toHaveBeenCalledWith(200);
    });

    it('should not call scrollTo when scroll position is undefined', () => {
      // Arrange
      const scrollToSpy = jest.fn();
      (component as any).dxListComponent = {
        instance: { scrollTo: scrollToSpy },
      } as any;

      // Act
      (component as any).restoreScrollPosition(undefined);
      fixture.detectChanges();

      // Assert
      expect(scrollToSpy).not.toHaveBeenCalled();
    });

    it('should not call scrollTo when scroll position is null', () => {
      // Arrange
      const scrollToSpy = jest.fn();
      (component as any).dxListComponent = {
        instance: { scrollTo: scrollToSpy },
      } as any;

      // Act
      (component as any).restoreScrollPosition(null as any);
      fixture.detectChanges();

      // Assert
      expect(scrollToSpy).not.toHaveBeenCalled();
    });

    it('should handle scroll position of 0', () => {
      // Arrange
      const scrollToSpy = jest.fn();
      (component as any).dxListComponent = {
        instance: { scrollTo: scrollToSpy },
      } as any;

      // Act
      (component as any).restoreScrollPosition(0);
      fixture.detectChanges();

      // Assert
      expect(scrollToSpy).toHaveBeenCalledWith(0);
    });

    it('should not throw when dxListComponent is undefined', () => {
      // Arrange
      (component as any).dxListComponent = undefined;

      // Act & Assert
      expect(() => {
        (component as any).restoreScrollPosition(100);
        fixture.detectChanges();
      }).not.toThrow();
    });

    it('should not throw when dxListComponent instance is null', () => {
      // Arrange
      (component as any).dxListComponent = { instance: null };

      // Act & Assert
      expect(() => {
        (component as any).restoreScrollPosition(100);
        fixture.detectChanges();
      }).not.toThrow();
    });
  });

  describe('allowItemReordering template behavior', () => {
    it('should render dxo-list-item-dragging when allowItemReordering is true', () => {
      // Arrange
      component.allowItemReordering = true;

      // Act
      fixture.detectChanges();

      // Assert
      const dragging = fixture.nativeElement.querySelector('dxo-list-item-dragging');
      expect(dragging).not.toBeNull();
    });

    it('should not render dxo-list-item-dragging when allowItemReordering is false', () => {
      // Arrange
      component.allowItemReordering = false;

      // Act
      fixture.detectChanges();

      // Assert
      const dragging = fixture.nativeElement.querySelector('dxo-list-item-dragging');
      expect(dragging).toBeNull();
    });

    it('should add allowItemReordering CSS class to dx-list when allowItemReordering is true', () => {
      // Arrange
      component.allowItemReordering = true;

      // Act
      fixture.detectChanges();

      // Assert
      const dxList = fixture.nativeElement.querySelector('dx-list');
      expect(dxList.classList).toContain('allowItemReordering');
    });

    it('should not add allowItemReordering CSS class to dx-list when allowItemReordering is false', () => {
      // Arrange
      component.allowItemReordering = false;

      // Act
      fixture.detectChanges();

      // Assert
      const dxList = fixture.nativeElement.querySelector('dx-list');
      expect(dxList.classList).not.toContain('allowItemReordering');
    });

    it('should render dxo-list-item-dragging when allowItemReordering changes from false to true', () => {
      // Arrange - start disabled
      component.allowItemReordering = false;
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('dxo-list-item-dragging')).toBeNull();

      // Act - enable reordering
      component.allowItemReordering = true;
      fixture.detectChanges();

      // Assert
      expect(fixture.nativeElement.querySelector('dxo-list-item-dragging')).not.toBeNull();
    });

    it('should remove dxo-list-item-dragging when allowItemReordering changes from true to false', () => {
      // Arrange - start enabled
      component.allowItemReordering = true;
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('dxo-list-item-dragging')).not.toBeNull();

      // Act - disable reordering
      component.allowItemReordering = false;
      fixture.detectChanges();

      // Assert
      expect(fixture.nativeElement.querySelector('dxo-list-item-dragging')).toBeNull();
    });
  });
});
