/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FiltersComponent } from './filters.component';
import { DropdownFilter } from './models/filter-dropdown';
import { using } from 'jasmine-test-cases';
import { FilterType } from './models/filter-type';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FilterData } from './models/filter-data';
import { SliderFilter, SliderFilterItem } from './models/filter-slider';

describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FiltersComponent],
      providers: [
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
      imports: [TranslocoTestingModule],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filterType', () => {
    const result = component.filterType;

    expect(result).toEqual(FilterType);
  });

  [
    { dataSource: [{ filter: 'test' }, { filter: 'test' }], expectedLength: 2 },
    { dataSource: null, expectedLength: 0 },
  ].forEach((args) => {
    it('set filterData', () => {
      expect(component.filterValues.length).toEqual(0);

      const filterData = new FilterData();
      (filterData.dataSource as any) = args.dataSource;

      component.filterData = filterData;

      expect(component.filterValues.length).toEqual(args.expectedLength);
    });
  });

  it('set filterData with null', () => {
    component.filters = new FilterData();

    component.filterData = null;

    expect(component.filters).toBeDefined();
  });

  using
    .cases([['test'], false, false], [['test'], true, true], [undefined, false, true], [[], false, true])
    .it('disableResetButton', (value, disabledFilters, expectedResult) => {
      component.disabledFilters = disabledFilters;
      component.filterValues.push({ filter: new DropdownFilter(), value });

      const result = component.disableResetButton();

      expect(result).toBe(expectedResult);
    });

  using
    .cases([['1', '2'], false, false], [['1', '3'], false, true])
    .it('disableResetButton - sliderFilter', (value, disabledFilters, expectedResult) => {
      component.disabledFilters = disabledFilters;
      const filter = new SliderFilter();
      filter.data = [
        new SliderFilterItem('someId1', '1'),
        new SliderFilterItem('someId2', '2'),
        new SliderFilterItem('someId3', '3'),
      ];
      component.filterValues.push({ filter, value });

      const result = component.disableResetButton();

      expect(result).toBe(expectedResult);
    });

  it('resetFilters', () => {
    spyOn(component.resetFiltersSubject, 'next');
    spyOn(component.resetFiltersAdditionalAction, 'emit');

    component.resetFilters();

    expect(component.resetFiltersSubject.next).toHaveBeenCalledTimes(1);
    expect(component.resetFiltersAdditionalAction.emit).toHaveBeenCalledTimes(1);
  });

  it('selectionChangedFilter', () => {
    spyOn(component.selectionChanged, 'emit');
    const filter = new DropdownFilter();
    const value = 'test';
    component.filterValues.push({ filter: filter, value: 'something' });

    component.selectionChangeFilter(value, filter);

    expect(component.filterValues.find((f) => f.filter === filter).value).toEqual(value);
    expect(component.selectionChanged.emit).toHaveBeenCalledWith({ selection: value, filter: filter });
  });
});
