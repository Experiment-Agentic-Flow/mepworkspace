import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FocusHelper } from '@hcworkspace/ecui/utils-common';
import { TestHelper } from '../../test-helper';
import { SearchComponent } from './search.component';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;
  let helper: TestHelper;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SearchComponent, FormsModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(SearchComponent);
    helper = new TestHelper(fixture.debugElement);
    component = fixture.componentInstance;
    component.id = 'search';
    fixture.detectChanges();
  });

  describe('initialization', () => {
    it('should create component with required elements when rendered', () => {
      expect(component).toBeTruthy();
      expect(helper.mustHaveIds([component.id, `${component.id}-icon`, `${component.id}-input`])).toEqual([]);
    });

    it('should hide clear button when input is empty', () => {
      expect(helper.getById(`${component.id}-clear`).hidden).toBeTruthy();
    });
  });

  describe('search input behavior', () => {
    it('should emit searching with trimmed value and show clear button when input is set', () => {
      const searchingSpy = jest.spyOn(component.searching, 'emit');
      const searchClearedSpy = jest.spyOn(component.searchCleared, 'emit');

      component.input = '  abc  ';
      fixture.detectChanges();

      expect(component.input).toBe('abc');
      expect(searchingSpy).toHaveBeenCalledWith('abc');
      expect(searchingSpy).toHaveBeenCalledTimes(1);
      expect(searchClearedSpy).not.toHaveBeenCalled();
      expect(helper.getById(`${component.id}-clear`).hidden).toBeFalsy();
    });

    it('should clear search and not emit searching when input is empty string', () => {
      const searchingSpy = jest.spyOn(component.searching, 'emit');
      const searchClearedSpy = jest.spyOn(component.searchCleared, 'emit');

      component.input = '';

      expect(component.input).toBe('');
      expect(searchingSpy).not.toHaveBeenCalled();
      expect(searchClearedSpy).toHaveBeenCalledTimes(1);
    });

    it('should trim whitespace and emit searchCleared when input contains only spaces', () => {
      const searchingSpy = jest.spyOn(component.searching, 'emit');
      const searchClearedSpy = jest.spyOn(component.searchCleared, 'emit');

      component.input = '   ';

      expect(component.input).toBe('');
      expect(searchingSpy).not.toHaveBeenCalled();
      expect(searchClearedSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('clearing search', () => {
    it('should clear input and emit searchCleared when clearSearch is called', () => {
      const searchingSpy = jest.spyOn(component.searching, 'emit');
      const searchClearedSpy = jest.spyOn(component.searchCleared, 'emit');
      component.input = 'abc';
      jest.clearAllMocks();

      component.clearSearch();
      fixture.detectChanges();

      expect(component.input).toBe('');
      expect(helper.getById(`${component.id}-clear`).hidden).toBeTruthy();
      expect(searchClearedSpy).toHaveBeenCalledTimes(1);
      expect(searchingSpy).not.toHaveBeenCalled();
    });

    it('should clear input and hide clear button when clear button is clicked', () => {
      const searchClearedSpy = jest.spyOn(component.searchCleared, 'emit');
      const focusSpy = jest.spyOn(FocusHelper, 'timeoutFocus').mockImplementation(() => undefined);
      component.input = 'abc';
      jest.clearAllMocks();

      helper.getById(`${component.id}-clear`).click();
      fixture.detectChanges();

      expect(component.input).toBe('');
      expect(helper.getById(`${component.id}-clear`).hidden).toBeTruthy();
      expect(searchClearedSpy).toHaveBeenCalledTimes(1);
      expect(focusSpy).toHaveBeenCalledWith(`${component.id}-input`, 250);
    });
  });

});
