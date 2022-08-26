/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { DropdownComponent } from '../dropdown/dropdown.component';
import { SearchFilter } from '../model/search-filter';
import { SuggestionGroup } from '../model/suggestion';

import { SearchBarComponent } from './search-bar.component';

describe('SearchBarComponent', () => {
  let component: SearchBarComponent;
  let fixture: ComponentFixture<SearchBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SearchBarComponent, DropdownComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  [
    { inputValue: '', expectedCallTimes: 0 },
    { inputValue: 'test', expectedCallTimes: 1 },
  ].forEach((args) => {
    it('valueChange', () => {
      spyOn(component, 'getSuggestions');

      component.valueChange(args.inputValue);

      expect(component.getSuggestions).toHaveBeenCalledTimes(args.expectedCallTimes);
    });
  });

  it('valueChange - will empty suggestions', () => {
    component.suggestionsGroups = [{ values: [{ value: 'asd' }], groupName: 'group', groupProperty: 'property' }];

    component.valueChange('');

    expect(component.suggestionsGroups).toEqual([]);
  });

  [
    { inputValue: '', expectedValue: false },
    { inputValue: 'test', expectedValue: true },
  ].forEach((args) => {
    it('valueChange - will set loadingscreen', () => {
      spyOn(component, 'getSuggestions');
      component.showLoadingScreen = false;

      component.valueChange(args.inputValue);

      expect(component.showLoadingScreen).toBe(args.expectedValue);
    });
  });

  [
    { inputValue: '', expectedCallTimes: 1 },
    { inputValue: 'test', expectedCallTimes: 1 },
  ].forEach((args) => {
    it('onValueChange - call value change', () => {
      spyOn(component, 'valueChange');
      component.searchOnType = true;

      component.onValueChange(args.inputValue);

      expect(component.valueChange).toHaveBeenCalledTimes(args.expectedCallTimes);
    });
  });

  [
    { inputValue: '', expectedCallTimes: 0 },
    { inputValue: 'test', expectedCallTimes: 0 },
  ].forEach((args) => {
    it('onValueChange - Search on enter true', () => {
      spyOn(component, 'valueChange');
      component.searchOnType = false;

      component.onValueChange(args.inputValue);

      expect(component.valueChange).toHaveBeenCalledTimes(args.expectedCallTimes);
    });
  });

  it('onValueChange - set input value', () => {
    spyOn(component, 'valueChange');
    component.inputValue = '';

    component.onValueChange('test');

    expect(component.inputValue).toEqual('test');
  });

  it('getSuggestions - will hide loadingscreen', () => {
    component.getSuggestionsFunction = (asd) => new BehaviorSubject([]);
    component.showLoadingScreen = true;

    component.getSuggestions('asd');

    expect(component.showLoadingScreen).toBe(false);
  });

  it('getSuggestions - will call bold function', () => {
    const resultGroups: SuggestionGroup[] = [
      { groupName: 'group', groupProperty: 'property', values: [{ value: 'value' }] },
    ];
    component.getSuggestionsFunction = (asd, dsa) => new BehaviorSubject(resultGroups);

    component.getSuggestions('val');

    expect(component.suggestionsGroups[0].values[0].displayValue).toEqual('val<strong>ue</strong>');
  });

  it('onSelectFilter - will set correct selected value', () => {
    const searchFilter = { filterProperty: 'property', items: [], placeholder: 'placeholder', id: 'id' };
    component.filters = [searchFilter];

    component.onSelectFilter({ ...searchFilter, selectedValue: 'test' });

    expect(component.filters[0].selectedValue).toEqual('test');
  });

  it('selectOption - will set input value', () => {
    component.inputValue = 'someValue';

    component.selectOption('property', 'test');

    expect(component.inputValue).toEqual('test');
  });

  it('selectOption - will emit suggestion', () => {
    spyOn(component.selectedValue, 'emit');

    component.selectOption('property', 'test');

    expect(component.selectedValue.emit).toHaveBeenCalledTimes(1);
    expect(component.selectedValue.emit).toHaveBeenCalledWith({ property: 'property', value: 'test' });
  });

  it('setSearchFilters - will set id', () => {
    const searchFilters: SearchFilter[] = [
      {
        filterProperty: 'property',
        items: [],
        placeholder: 'placeholder',
      },
      {
        filterProperty: 'property2',
        items: [],
        placeholder: 'placeholder2',
      },
    ];
    component.searchFilters = searchFilters;

    component.selectOption('property', 'test');

    expect(component.filters[0].id).toEqual('0');
    expect(component.filters[1].id).toEqual('1');
  });

  [
    { toBoldValue: 'test', expectedResult: 'te<strong>st</strong>' },
    { toBoldValue: 'testtest', expectedResult: 'te<strong>st</strong>te<strong>st</strong>' },
    { toBoldValue: 'incinerate', expectedResult: '<strong>incinera</strong>te' },
  ].forEach((args) => {
    it('boldEverythingButValue - will bold correctly', () => {
      const value = 'te';

      const result = component.boldEverythingButValue(value, args.toBoldValue);

      expect(result).toEqual(args.expectedResult);
    });
  });
});
