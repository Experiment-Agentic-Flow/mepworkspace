import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Guid } from 'guid-typescript';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FilterPanelComponent } from './filter-panel.component';
import { FilterRowComponent } from './filter-row.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FilterModel } from './filter-model';
import { ValuesProvider } from '@hcworkspace/ecui/utils-common';
import { UiCommonModule } from '../../ui-common.module';
import { ViewConditionInfo } from '../../view/view-condition-info';
import { FilterSource } from '../filters/filter-conditions/filter-source';
import { ValueChecked } from '../filters/filter-conditions/value-checked';
import { NoneCondition } from '../filters/filter-conditions/none-condition';
import { FilterChangeEvent, FilterChangeTypes } from '@hcworkspace/ecui/ui-common-model';

describe('FilterPanelComponent', () => {
  let component: FilterPanelComponent;
  let fixture: ComponentFixture<FilterPanelComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        FilterPanelComponent, FilterRowComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        UiCommonModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(FilterPanelComponent);
    component = fixture.componentInstance;
    component.setDeleteSortedChip = undefined;

    component.setDeleteSortedChip = new FilterModel();
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
      expect(component.hasNewRow).toBeFalsy();
      expect(component.filters.length).toBe(0);
    });
  });

  describe('addNewRow', () => {
    it('should add a new row with default state when no row exists', () => {
      component.addNewRow();

      expect(component.hasNewRow).toBeTruthy();
      expect(component.filters.length).toBe(1);
      expect(component.filters[0].isExpanded).toBeTruthy();
      expect(component.filters[0].isRowSelected).toBeTruthy();
      expect(component.filters[0].condition).toBeDefined();
      expect(component.filters[0].filterSource).toBeDefined();
    });

    it('should not add a duplicate row when a new row already exists', () => {
      component.addNewRow();
      component.addNewRow();

      expect(component.filters.length).toBe(1);
    });

    it('should remove new rows when isActive is set to true', () => {
      component.addNewRow();
      expect(component.filters.length).toBe(1);

      component.isActive = true;

      expect(component.isActiveState).toBe(true);
      expect(component.filters.length).toBe(0);
    });
  });

  describe('updateRow', () => {
    it('should update the matching row by new-row fallback and leave id undefined when row has no id', () => {
      component.isActive = false;
      component.addNewRow();

      const item = new FilterModel();
      item.condition = new ViewConditionInfo('1', 'name', 'Name', DataType.String);
      item.filterSource = new FilterSource('name', 'Name');
      item.filterSource.filterByValueChecked = { Name: new ValueChecked(true) };
      component.updateRow(item);

      const filter = component.filters[0];
      expect(filter.id).toBeUndefined();
    });

    it('should emit conditionsUpdated and editingInfoAdded when a row with an id is saved', () => {
      component.isActive = false;
      component.addNewRow();

      const item = new FilterModel();
      item.condition = new ViewConditionInfo('1', 'name', 'Name', DataType.String);
      item.filterSource = new FilterSource('name', 'Name');
      item.filterSource.filterByValueChecked = { Name: new ValueChecked(true) };
      component.updateRow(item);

      const filter = component.filters[0];
      filter.id = Guid.create().toString();
      filter.filterSource = new FilterSource('name', 'Name');
      filter.filterSource.filterByValueChecked = { Name: new ValueChecked(false) };

      const spy1 = jest.spyOn(component.conditionsUpdated, 'emit');
      const spy2 = jest.spyOn(component.editingInfoAdded, 'emit');

      component.updateRow(filter);

      expect(spy1).toHaveBeenCalledTimes(1);
      expect(spy1).toHaveBeenCalledWith([filter.condition]);
      expect(spy2).toHaveBeenCalledTimes(1);
      expect(spy2).toHaveBeenCalledWith(filter);
    });

    it('should emit conditionsUpdated when filterByValueChecked is undefined', () => {
      component.isActive = false;
      component.addNewRow();

      const item = new FilterModel();
      item.condition = new ViewConditionInfo('1', 'name', 'Name', DataType.String);
      item.filterSource = new FilterSource('name', 'Name');
      item.filterSource.filterByValueChecked = undefined;
      item.id = Guid.create().toString();

      const spy1 = jest.spyOn(component.conditionsUpdated, 'emit');
      component.updateRow(item);

      expect(spy1).toHaveBeenCalledTimes(1);
    });

    it('should emit filterChanged with changedByUser true when onFilterChanged is called', () => {
      component.isActive = false;
      component.addNewRow();

      const item = new FilterModel();
      item.condition = new ViewConditionInfo('1', 'name', 'Name', DataType.String);
      item.filterSource = new FilterSource('name', 'Name');
      item.filterSource.filterByValueChecked = { Name: new ValueChecked(true) };
      item.id = Guid.create().toString();
      component.updateRow(item);

      const filter = component.filters[0];
      filter.filterSource.condition = new NoneCondition();

      const spy = jest.spyOn(component.filterChanged, 'emit');
      const event = new FilterChangeEvent(filter.filterSource.columnName, FilterChangeTypes.ClearAll);
      component.onFilterChanged(filter, event);

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({ fcEvent: event, changedByUser: true });
    });
  });

  describe('setAllViewConditionInfo', () => {
    it('should load filters when view conditions are provided', () => {
      const vci = new ViewConditionInfo('typeId', undefined, undefined, DataType.String);
      component.setAllViewConditionInfo = [vci];

      expect(component.filters.length).toBe(1);
      const filter = component.filters[0];
      expect(filter.id).toBeDefined();
    });
  });

  describe('loadDetails', () => {
    it('should load details and populate visible filters when values are available', () => {
      component.loadDetails(undefined);

      let getValues = () => {
        return [{key:'Name',value:'name'}];
      }
      const vci = new ViewConditionInfo('1','name','Name',DataType.String);
      vci.setOfValues = ['name1','name2'];
      component.filterValuesProvider = new ValuesProvider();
      component.filterValuesProvider.getValues = getValues;
      component.loadDetails([vci]);

      getValues = () => {
        return [{key:undefined, value:undefined}];
      };
      component.filterValuesProvider.getValues = getValues;
      component.loadDetails([vci]);
      expect(component.filters.length).toBe(1);
      expect(component.visibleFilters.length).toBe(1);

      vci.setOfValues.clear();
      component.loadDetails([vci]);
    });
  });

  describe('createFilterSource', () => {
    it('should return an empty array when filterByValueChecked is undefined', () => {
      const filter = new FilterModel();
      filter.filterSource = new FilterSource('name', 'Name');
      filter.condition = new ViewConditionInfo('1', 'name', 'Name', DataType.String);
      filter.filterSource.filterByValueChecked = undefined;

      expect(component.createFilterSource(filter)).toEqual([]);
    });

    it('should return sorted filter items for string data type when checked values exist', () => {
      const filter = new FilterModel();
      filter.filterSource = new FilterSource('name', 'Name');
      filter.condition = new ViewConditionInfo('1', 'name', 'Name', DataType.String);
      filter.filterSource.filterByValueChecked = { 'Zebra': new ValueChecked(true), 'Apple': new ValueChecked(true) };

      const result = component.createFilterSource(filter);

      expect(result.length).toBe(2);
      expect(result[0].value).toBe('Apple');
      expect(result[1].value).toBe('Zebra');
      expect(result.every(item => item.found)).toBe(true);
    });

    it('should return sorted filter items for numeric data type when checked values exist', () => {
      const filter = new FilterModel();
      filter.filterSource = new FilterSource('cost', 'Cost');
      filter.condition = new ViewConditionInfo('1', 'cost', 'Cost', DataType.Number);
      filter.filterSource.filterByValueChecked = { '10': new ValueChecked(true), '2': new ValueChecked(true) };

      const result = component.createFilterSource(filter);

      expect(result.length).toBe(2);
      expect(result[0].value).toBe('10');
      expect(result[1].value).toBe('2');
    });
  });

});
