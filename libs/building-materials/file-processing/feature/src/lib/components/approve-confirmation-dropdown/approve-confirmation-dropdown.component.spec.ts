import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApproveConfirmationDropdownComponent } from './approve-confirmation-dropdown.component';

describe('ApproveConfirmationDropdownComponent', () => {
  let component: ApproveConfirmationDropdownComponent;
  let fixture: ComponentFixture<ApproveConfirmationDropdownComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [ApproveConfirmationDropdownComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ApproveConfirmationDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('inputs', () => {
    it('should have default buttonText of "Approve"', () => {
      expect(component.buttonText()).toBe('Approve');
    });

    it('should have default buttonIcon of "check_circle_outlined"', () => {
      expect(component.buttonIcon()).toBe('check_circle_outlined');
    });

    it('should have default disabled of false', () => {
      expect(component.disabled()).toBe(false);
    });

    it('should have default isSaving of false', () => {
      expect(component.isSaving()).toBe(false);
    });

    it('should accept custom buttonText', () => {
      fixture.componentRef.setInput('buttonText', 'Custom Text');

      expect(component.buttonText()).toBe('Custom Text');
    });

    it('should accept custom buttonIcon', () => {
      fixture.componentRef.setInput('buttonIcon', 'custom_icon');

      expect(component.buttonIcon()).toBe('custom_icon');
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
