import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ToggleButtonComponent } from './toggle-button.component';

describe('ToggleButtonComponent', () => {
  let component: ToggleButtonComponent;
  let fixture: ComponentFixture<ToggleButtonComponent>;

  beforeEach(async () => {
    component = new ToggleButtonComponent();
    component.buttons = [
      { label: 'currentLabel', isSelected: true },
      { label: 'newLabel', isSelected: false },
    ];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    component.selectedChange = { emit: jest.fn() } as any;

    await TestBed.configureTestingModule({
      declarations: [ToggleButtonComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ToggleButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onSelectedChange', () => {
    it('should emit selectedChange with the new value when labels are different', () => {
      component.buttons = [
        { label: 'currentLabel', isSelected: true },
        { label: 'newLabel', isSelected: false },
      ];
      const newValue = component.buttons[1];
      const spy = jest.spyOn(component.selectedChange, 'emit');

      component.onSelectedChange(newValue);

      expect(component.buttons[0].isSelected).toBe(false);
      expect(newValue.isSelected).toBe(true);
      expect(spy).toHaveBeenCalledWith(newValue);
    });

    it('should emit selectedChange when labels are the same', () => {
      const sameValue = { label: 'currentLabel', isSelected: true };
      const spy = jest.spyOn(component.selectedChange, 'emit');

      component.onSelectedChange(sameValue);

      expect(sameValue.isSelected).toBe(true);
      expect(spy).toHaveBeenCalledWith(sameValue);
    });

    it('should emit selectedChange if no button is currently selected', () => {
      component.buttons = [
        { label: 'currentLabel', isSelected: false },
        { label: 'newLabel', isSelected: false },
      ];

      const selectedButton = component.buttons[1];
      const spy = jest.spyOn(component.selectedChange, 'emit');

      component.onSelectedChange(selectedButton);

      expect(component.buttons[1].isSelected).toBe(true);
      expect(spy).toHaveBeenCalledWith(selectedButton);
    });

    it('should keep isSelected true if the button is already selected', () => {
      component.buttons = [
      { label: 'currentLabel', isSelected: true },
      { label: 'newLabel', isSelected: false },
      ];
      const selectedButton = component.buttons[0];
      const spy = jest.spyOn(component.selectedChange, 'emit');

      component.onSelectedChange(selectedButton);

      expect(selectedButton.isSelected).toBe(true);
      expect(spy).toHaveBeenCalledTimes(0);
    });
  });
});