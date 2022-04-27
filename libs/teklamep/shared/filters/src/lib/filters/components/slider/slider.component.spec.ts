/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SliderComponent } from './slider.component';
import { SliderFilterItem } from '../../models/filter-slider';
import { using } from 'jasmine-test-cases';
import { BehaviorSubject } from 'rxjs';

describe('SliderComponent', () => {
  let component: SliderComponent;
  let fixture: ComponentFixture<SliderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SliderComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SliderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit', () => {
    component.currentLowValue = 5;
    component.currentHighValue = 6;
    component.lowestValue = 1;
    component.highestValue = 10;
    component.resetFiltersSubject = new BehaviorSubject('');
    spyOn(component as any, 'initializeFilterData');
    spyOn(component.resetFiltersSubject, 'subscribe').and.callThrough();

    component.ngOnInit();

    expect((component as any).initializeFilterData).toHaveBeenCalledTimes(1);
    expect(component.resetFiltersSubject.subscribe).toHaveBeenCalledTimes(1);
    expect(component.currentLowValue).toEqual(1);
    expect(component.currentHighValue).toEqual(10);
  });

  using
    .cases([[new SliderFilterItem('', '')], false], [[], true], [undefined, true])
    .it('set data input', (testValue, showLoadingScreenExpectedValue) => {
      component.showLoadingScreen = true;
      spyOn(component as any, 'assignDataSource').and.callFake(() => {});

      component.data = testValue;

      expect(component.showLoadingScreen).toEqual(showLoadingScreenExpectedValue);
      expect((component as any).assignDataSource).toHaveBeenCalledWith(testValue);
    });

  it('initialize filter data', () => {
    const filterDataMock = {
      data: [],
      label: 'TEST',
    };

    component.filterData = filterDataMock;
    (component as any).initializeFilterData();

    expect(component.filterLabel).toEqual(filterDataMock.label);
    expect(component.rangeLabels).toBeDefined();
    expect(component.tooltip).toBeDefined();
  });

  using
    .cases(
      [{ start: undefined, end: undefined }, [undefined, undefined]],
      [{ start: 1, end: 10 }, [1, 10]],
      [{ start: 10, end: 1 }, [1, 10]]
    )
    .it('handle value change', (event, expectedEmit) => {
      spyOn(component.selection, 'emit');

      component.handleValueChange(event);

      expect(component.selection.emit).toHaveBeenCalledWith(expectedEmit);
    });

  it('handle value change undefined', () => {
    spyOn(component.selection, 'emit');

    component.handleValueChange(undefined);

    expect(component.selection.emit).toHaveBeenCalledTimes(0);
  });

  using
    .cases(
      [[new SliderFilterItem('0', '13'), new SliderFilterItem('1', '1'), new SliderFilterItem('2', '5')], false],
      [[new SliderFilterItem('0', '13')], true]
    )
    .it('assign data source', (values, filtersDisabled) => {
      const initialDataSource = component.dataSource;

      (component as any).assignDataSource(values);

      expect(component.dataSource).not.toEqual(initialDataSource);
      expect(component.disabled).toEqual(filtersDisabled);
    });

  [
    {
      values: [
        new SliderFilterItem('0', '13'),
        new SliderFilterItem('1', '1'),
        new SliderFilterItem('2', '50'),
        new SliderFilterItem('2', '520'),
      ],
      currentLowValueExpected: 90,
      currentHighValueExpected: 520,
    },
    {
      values: [
        new SliderFilterItem('0', '95'),
        new SliderFilterItem('1', '510'),
        new SliderFilterItem('2', '100'),
        new SliderFilterItem('2', '1501'),
      ],
      currentLowValueExpected: 95,
      currentHighValueExpected: 1500,
    },
    {
      values: [
        new SliderFilterItem('0', '95'),
        new SliderFilterItem('1', '510'),
        new SliderFilterItem('2', '100'),
        new SliderFilterItem('2', '1499'),
      ],
      currentLowValueExpected: 95,
      currentHighValueExpected: 1499,
    },
    {
      values: [
        new SliderFilterItem('0', '13'),
        new SliderFilterItem('1', '1'),
        new SliderFilterItem('2', '50'),
        new SliderFilterItem('2', '1501'),
      ],
      currentLowValueExpected: 90,
      currentHighValueExpected: 1500,
    },
  ].forEach((args) => {
    it('assign data source - keeping the selected value', () => {
      component.selectedStartValue = 90;
      component.selectedEndValue = 1500;
      (component as any).assignDataSource(args.values);

      console.log(component.selectedStartValue);
      expect(Number(component.currentHighValue)).toEqual(args.currentHighValueExpected);
      expect(Number(component.currentLowValue)).toEqual(args.currentLowValueExpected);
    });
  });

  it('assign data source invalid', () => {
    const initialDataSource = component.dataSource;
    (component as any).assignDataSource(undefined);

    expect(component.dataSource).toEqual(initialDataSource);
    expect(component.disabled).toEqual(true);
  });
});
