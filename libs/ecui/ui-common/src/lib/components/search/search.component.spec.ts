import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TestHelper } from '../../test-helper';
import { SearchComponent } from './search.component';

describe(SearchComponent.name, () => {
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
    fixture = TestBed.createComponent(SearchComponent);
    helper = new TestHelper(fixture.debugElement);
    component = fixture.componentInstance;
    component.id = 'search';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
      expect(helper.getById(`${component.id}-clear`).hidden).toBeTruthy();
      expect(helper.mustHaveIds([component.id, `${component.id}-icon`, `${component.id}-input`])).toEqual([]);
    });
  });

  describe('input', () => {
    it('should search', () => {
      component.input = '';
      expect(component.input).toBe('');

      component.input = ' ';
      expect(component.input).toBe('');

      component.input = 'abc';
      fixture.detectChanges();
      expect(helper.getById(`${component.id}-clear`).hidden).toBeFalsy();

      component.clearSearch();
      fixture.detectChanges();
      expect(helper.getById(`${component.id}-clear`).hidden).toBeTruthy();
      expect(component.input.length).toBe(0);

      component.input = 'abc';
      helper.getById(`${component.id}-clear`).click();
      fixture.detectChanges();
      expect(helper.getById(`${component.id}-clear`).hidden).toBeTruthy();
    });
  });

});
