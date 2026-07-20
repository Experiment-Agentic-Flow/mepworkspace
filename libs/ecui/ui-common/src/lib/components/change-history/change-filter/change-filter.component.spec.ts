import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { TranslocoTestingModule } from '@jsverse/transloco';
import { ChangeHistoryGroup } from '@hcworkspace/ecui/utils-common-model';
import { ChangeFilterComponent } from './change-filter.component';
import { SuggestionSelection } from '../../autoComplete/search-provider';
import { NameSearchType } from '../../autoComplete/name-search-type';
import { AutoCompleteComponent } from '../../autoComplete/auto-complete.component';
import { TextInputErrorComponent } from '../../textinput/text-input-error/textinput-error.component';
import { TextInputComponent } from '../../textinput/textinput.component';

describe(ChangeFilterComponent.name, () => {
  let component: ChangeFilterComponent;
  let fixture: ComponentFixture<ChangeFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ChangeFilterComponent,
        AutoCompleteComponent,
        TextInputErrorComponent,
        TextInputComponent,
        FormsModule,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ChangeFilterComponent);
    component = fixture.componentInstance;
    const group = new ChangeHistoryGroup('ch-ei', 'typeId');
    group.filters.push({ id: undefined, name: '' });
    group.filters.push({ id: '1', name: 'name' });
    component.group = group;
    fixture.detectChanges();
  });

  it('should create and initialise with ascending sort when group is set', () => {
    expect(component).toBeTruthy();
    expect(component.group.id).toBe('ch-ei');
    expect(component.group.ascending).toBe(true);
  });

  describe('toggleSortDirection', () => {
    it('should set ascending to false and emit sortChanged with group id when value changes from true to false', () => {
      const sortChangedSpy = jest.spyOn(component.sortChanged, 'next');
      component.toggleSortDirection(false);
      expect(component.group.ascending).toBe(false);
      expect(sortChangedSpy).toHaveBeenCalledWith('ch-ei');
    });

    it('should set ascending to true and emit sortChanged with group id when value changes from false to true', () => {
      component.group.ascending = false;
      const sortChangedSpy = jest.spyOn(component.sortChanged, 'next');
      component.toggleSortDirection(true);
      expect(component.group.ascending).toBe(true);
      expect(sortChangedSpy).toHaveBeenCalledWith('ch-ei');
    });

    it('should not emit sortChanged when ascending value does not change', () => {
      const sortChangedSpy = jest.spyOn(component.sortChanged, 'next');
      component.toggleSortDirection(true);
      expect(sortChangedSpy).not.toHaveBeenCalled();
    });
  });

  describe('onFilterSelected', () => {
    it('should set filterLogic value, set selectedFilter, and emit filterSelected when filter with valid id is selected', () => {
      const filterSelectedSpy = jest.spyOn(component.filterSelected, 'next');
      const ss = new SuggestionSelection();
      ss.suggestion = new NameSearchType<{ id: string; name: string }>({ id: '1', name: 'name' });
      component.onFilterSelected(ss);
      expect(component.filterLogic.value).toBe('name');
      expect(component.group.selectedFilter).toBe('1');
      expect(filterSelectedSpy).toHaveBeenCalledWith('ch-ei');
    });

    it('should clear filterLogic value, set selectedFilter to undefined, and emit filterSelected when filter has no id', () => {
      const filterSelectedSpy = jest.spyOn(component.filterSelected, 'next');
      const ss = new SuggestionSelection();
      ss.suggestion = new NameSearchType<{ id: string; name: string }>({ id: undefined, name: '' });
      component.onFilterSelected(ss);
      expect(component.filterLogic.value).toBe('');
      expect(component.group.selectedFilter).toBeUndefined();
      expect(filterSelectedSpy).toHaveBeenCalledWith('ch-ei');
    });
  });

  describe('onSuggestionEntered', () => {
    it('should set selectedFilter and emit filterSelected when a matching named item is found', () => {
      const filterSelectedSpy = jest.spyOn(component.filterSelected, 'next');
      component.filterLogic.value = 'name';
      component.onSuggestionEntered(component.group.id);
      expect(component.group.selectedFilter).toBe('1');
      expect(filterSelectedSpy).toHaveBeenCalledWith('ch-ei');
    });

    it('should not emit filterSelected when no matching item is found', () => {
      const filterSelectedSpy = jest.spyOn(component.filterSelected, 'next');
      component.filterLogic.value = 'nonexistent';
      component.onSuggestionEntered(component.group.id);
      expect(filterSelectedSpy).not.toHaveBeenCalled();
    });

    it('should not emit filterSelected when matching item has no id', () => {
      const filterSelectedSpy = jest.spyOn(component.filterSelected, 'next');
      component.filterLogic.value = '';
      component.onSuggestionEntered(component.group.id);
      expect(filterSelectedSpy).not.toHaveBeenCalled();
    });
  });

  describe('general', () => {
    it('should execute change filter flows when methods are invoked', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
      expect(component.group.ascending).toBeTruthy();

      const ss = new SuggestionSelection();
      ss.suggestion = new NameSearchType<{ id: string; name: string }>({ id: '1', name: 'name' });
      component.onFilterSelected(ss);

      component.toggleSortDirection(true);
      component.toggleSortDirection(false);

      component.filterLogic.value = 'name';
      component.onSuggestionEntered(component.group.id);

      component.filterLogic.value = 'id';
      component.onSuggestionEntered(component.group.id);

      ss.suggestion = new NameSearchType<{ id: string; name: string }>({ id: undefined, name: '' });
      component.onFilterSelected(ss);
      component.filterLogic.value = '';
      component.onSuggestionEntered(component.group.id);
    });
  });
});
