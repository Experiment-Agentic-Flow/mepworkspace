import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToggleButtonComponent } from './toggle-button.component';

describe('ToggleButtonComponent', () => {
  let component: ToggleButtonComponent;
  let fixture: ComponentFixture<ToggleButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ToggleButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ToggleButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('selectedChange', () => {
    it('should emit selectedChange with the new value when labels are different', () => {
      component.selected = { label: 'currentLabel', isSelected: true };
      const newValue = { label: 'newLabel', isSelected: false };
      const spy = jest.spyOn(component.selectedChange, 'emit');

      component.onSelectedChange(newValue);

      expect(newValue.isSelected).toBe(true);
      expect(spy).toHaveBeenCalledWith(newValue);
    });

    it('should not emit selectedChange when labels are the same', () => {
      component.selected = { label: 'currentLabel', isSelected: true };
      const sameValue = { label: 'currentLabel', isSelected: false };
      const spy = jest.spyOn(component.selectedChange, 'emit');

      component.onSelectedChange(sameValue);

      expect(sameValue.isSelected).toBe(false);
      expect(spy).not.toHaveBeenCalled();
    });
  });
});