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
import { NoneCondition } from '../filters/filter-conditions/filter-conditions';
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
    it('should add a new row and prevent duplicates when no row exists', () => {
      component.addNewRow();
      expect(component.hasNewRow).toBeTruthy();
      expect(component.filters.length).toBe(1);
      expect(component.filters[0].isExpanded).toBeTruthy();
      expect(component.filters[0].isRowSelected).toBeTruthy();
      expect(component.filters[0].condition).toBeDefined();
      expect(component.filters[0].filterSource).toBeDefined();

      component.addNewRow();
      expect(component.filters.length).toBe(1);

      component.isActive = true;
      expect(component.isActiveState).toBe(true);
      expect(component.filters.length).toBe(0);
    });
  });

  describe('updateRow', () => {
    it('should update the matching row and emit changes when a row is saved', () => {
      component.isActive = false;
      component.addNewRow();

      const item = new FilterModel();
      item.condition = new ViewConditionInfo('1','name','Name',DataType.String);
      //component.updateRow(item);

      item.filterSource = new FilterSource('name','Name');
      item.filterSource.filterByValueChecked = {Name: new ValueChecked(true)};
      component.updateRow(item);
      const filter = component.filters[0];
      // component.isActive = true;
      expect(filter.id).toBeUndefined();
      // expect(component.isActiveState).toBe(true);
      // expect(component.filters.length).toBe(0);

      const spy1 = jest.spyOn(component.conditionsUpdated, 'emit');
      const spy2 = jest.spyOn(component.editingInfoAdded, 'emit');

      filter.id = Guid.create().toString();
      filter.filterSource = new FilterSource('name','Name');
      filter.filterSource.filterByValueChecked = {Name: new ValueChecked(false)};
      component.updateRow(filter);

      expect(spy1).toHaveBeenCalled();
      expect(spy2).toHaveBeenCalled();

      filter.filterSource.filterByValueChecked = undefined;
      component.updateRow(filter);

      filter.filterSource.condition = new NoneCondition();
      component.onFilterChanged(filter, new FilterChangeEvent(filter.filterSource.columnName, FilterChangeTypes.ClearAll));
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
    it('should create filter items when checked values exist',()=>{
      const filter = new FilterModel();
      filter.filterSource = new FilterSource('name','Name');
      filter.condition = new ViewConditionInfo('1','name','Name',DataType.String);

      filter.filterSource.filterByValueChecked = undefined;
      expect(component.createFilterSource(filter)).toEqual([]);

      filter.filterSource.filterByValueChecked = {'Name1': new ValueChecked(true), 'Name2': new ValueChecked(true)};
      expect(component.createFilterSource(filter).length).toEqual(2);

      filter.filterSource = new FilterSource('cost','Cost');
      filter.condition = new ViewConditionInfo('1','cost','Cost',DataType.Number);

      filter.filterSource.filterByValueChecked = {'1': new ValueChecked(true), '2': new ValueChecked(true)};
      expect(component.createFilterSource(filter).length).toEqual(2);
    });
  });

});
