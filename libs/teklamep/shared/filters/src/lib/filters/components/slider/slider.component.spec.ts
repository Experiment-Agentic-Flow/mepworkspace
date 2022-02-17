/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SliderComponent } from './slider.component';
import { SliderFilterItem } from '../../models/filter-slider';
import { using } from 'jasmine-test-cases';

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
        label: 'TEST'
      }

      component.filterData = filterDataMock;
      (component as any).initializeFilterData();

      expect(component.filterLabel).toEqual(filterDataMock.label);
      expect(component.rangeLabels).toBeDefined();
      expect(component.tooltip).toBeDefined();
    });

    using.cases(
      [{start: undefined, end: undefined}, {start: undefined, end: undefined}],
      [{start: 1, end: 10}, {start: 1, end: 10}],
      [{start: 10, end: 1}, {start: 1, end: 10}]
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

    using.cases(
      [
        [
          new SliderFilterItem('0', '13'),
          new SliderFilterItem('1', '1'),
          new SliderFilterItem('2', '5')
        ],
        false
      ],
      [
        [
          new SliderFilterItem('0', '13'),
        ],
        true
      ]
    )
    .it('assign data source', (values, filtersDisabled ) => {
      const initialDataSource = component.dataSource;

      (component as any).assignDataSource(values);

      expect(component.dataSource).not.toEqual(initialDataSource);
      expect(component.filterDisabled).toEqual(filtersDisabled);
      expect(component.showLoadingScreen).toEqual(false);
    })

    it('assign data source invalid', () => {
      const initialDataSource = component.dataSource;
      (component as any).assignDataSource(undefined);

      expect(component.dataSource).toEqual(initialDataSource);
      expect(component.filterDisabled).toEqual(true);
      expect(component.showLoadingScreen).toEqual(false);
    })
});
