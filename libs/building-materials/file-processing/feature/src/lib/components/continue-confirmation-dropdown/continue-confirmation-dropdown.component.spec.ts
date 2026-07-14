import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContinueConfirmationDropdownComponent } from './continue-confirmation-dropdown.component';

describe('ContinueConfirmationDropdownComponent', () => {
  let component: ContinueConfirmationDropdownComponent;
  let fixture: ComponentFixture<ContinueConfirmationDropdownComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [ContinueConfirmationDropdownComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ContinueConfirmationDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('inputs', () => {
    it('should have default buttonText of "Continue"', () => {
      expect(component.buttonText()).toBe('Continue');
    });

    it('should have default buttonIcon of "arrow_next"', () => {
      expect(component.buttonIcon()).toBe('arrow_next');
    });

    it('should have default disabled of false', () => {
      expect(component.disabled()).toBe(false);
    });

    it('should have default isSaving of false', () => {
      expect(component.isSaving()).toBe(false);
    });

    it('should accept custom buttonText', () => {
      fixture.componentRef.setInput('buttonText', 'Next Step');

      expect(component.buttonText()).toBe('Next Step');
    });

    it('should accept custom buttonIcon', () => {
      fixture.componentRef.setInput('buttonIcon', 'arrow_forward');

      expect(component.buttonIcon()).toBe('arrow_forward');
    });

    it('should accept disabled input', () => {
      fixture.componentRef.setInput('disabled', true);

      expect(component.disabled()).toBe(true);
    });

    it('should accept isSaving input', () => {
      fixture.componentRef.setInput('isSaving', true);

      expect(component.isSaving()).toBe(true);
    });
  });

  describe('onCancel()', () => {
    it('should emit cancel event', () => {
      const cancelSpy = jest.fn();
      component.cancel.subscribe(cancelSpy);

      component.onCancel();

      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should close dropdown when cancel is called', () => {
      const mockDropdown = { menuVisible: true };
      (component as unknown as { dropdown: () => unknown }).dropdown = () => mockDropdown;

      component.onCancel();

      expect(mockDropdown.menuVisible).toBe(false);
    });
  });

  describe('onConfirm()', () => {
    it('should emit confirm event', () => {
      const confirmSpy = jest.fn();
      component.confirm.subscribe(confirmSpy);

      component.onConfirm();

      expect(confirmSpy).toHaveBeenCalled();
    });

    it('should close dropdown when confirm is called', () => {
      const mockDropdown = { menuVisible: true };
      (component as unknown as { dropdown: () => unknown }).dropdown = () => mockDropdown;

      component.onConfirm();

      expect(mockDropdown.menuVisible).toBe(false);
    });
  });

  describe('closeDropdown()', () => {
    it('should handle undefined dropdown gracefully', () => {
      (component as unknown as { dropdown: () => unknown }).dropdown = () => undefined;

      expect(() => component.onCancel()).not.toThrow();
    });

    it('should handle null dropdown gracefully', () => {
      (component as unknown as { dropdown: () => unknown }).dropdown = () => null;

      expect(() => component.onConfirm()).not.toThrow();
    });
  });
});
