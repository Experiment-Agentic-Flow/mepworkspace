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
    { inputValue: 'test', expectedCallTimes: 0 },
  ].forEach((args) => {
    it('onValueChange - Search on enter true', () => {
      spyOn(component, 'getSuggestions');
      component.searchOnType = false;

      component.onValueChange(args.inputValue);

      setTimeout(() => {
        expect(component.getSuggestions).toHaveBeenCalledTimes(args.expectedCallTimes);
      }, 600);
    });
  });

  it('onValueChange - set input value', () => {
    spyOn(component, 'getSuggestions');
    component.inputValue = '';

    component.onValueChange('test');

    expect(component.inputValue).toEqual('test');
  });

  it('getSuggestions - will hide loadingscreen', () => {
    component.getSuggestionsFunction = (asd) => new BehaviorSubject([]);
    component.showLoadingScreen = true;

    component.inputValue = 'asd';
    component.getSuggestions('asd');

    expect(component.showLoadingScreen).toBe(false);
  });

  it('getSuggestions - will not call bold function', () => {
    const resultGroups: SuggestionGroup[] = [
      { groupName: 'group', callFunction: () => 'property', values: [{ value: 'value' }] },
    ];
    component.inputValue = 'vale';
    component.getSuggestionsFunction = (asd, dsa) => new BehaviorSubject(resultGroups);

    component.getSuggestions('val');

    expect(component.suggestionsGroups).toBeUndefined();
  });

  it('getSuggestions - will call bold function', () => {
    const resultGroups: SuggestionGroup[] = [
      { groupName: 'group', callFunction: () => 'property', values: [{ value: 'value' }] },
    ];
    component.inputValue = 'val';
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
    const callFunction = () => 'property';
    component.selectOption(callFunction, 'test');

    expect(component.selectedValue.emit).toHaveBeenCalledTimes(1);
    expect(component.selectedValue.emit).toHaveBeenCalledWith({ callFunction, value: 'test' });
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
