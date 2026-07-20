import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChipLiteSelectComponent } from './chip-lite-select.component';

describe('ChipLiteSelectComponent', () => {
  let component: ChipLiteSelectComponent;
  let fixture: ComponentFixture<ChipLiteSelectComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [ChipLiteSelectComponent, FormsModule],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(ChipLiteSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('initial state', () => {
    it('should have isSelected false and label undefined when component is created', () => {
      expect(component.isSelected).toBe(false);
      expect(component.label).toBeUndefined();
    });
  });

  describe('toggleSelected', () => {
    it('should set isSelected to true and emit true when chip is unselected', () => {
      const spy = jest.spyOn(component.selected, 'emit');
      component.label = 'Test';

      component.toggleSelected();

      expect(component.isSelected).toBe(true);
      expect(component.label).toBe('Test');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should set isSelected to false and emit false when chip is already selected', () => {
      const spy = jest.spyOn(component.selected, 'emit');
      component.isSelected = true;
      component.label = 'Test';

      component.toggleSelected();

      expect(component.isSelected).toBe(false);
      expect(component.label).toBe('Test');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(false);
    });

    it('should toggle isSelected back to true and emit true when toggled twice from unselected', () => {
      const spy = jest.spyOn(component.selected, 'emit');

      component.toggleSelected();
      component.toggleSelected();

      expect(component.isSelected).toBe(false);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(spy).toHaveBeenNthCalledWith(1, true);
      expect(spy).toHaveBeenNthCalledWith(2, false);
    });
  });
});
