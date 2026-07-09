import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiscardConfirmationDropdownComponent, DiscardDropdownVariant } from './discard-confirmation-dropdown.component';

describe('DiscardConfirmationDropdownComponent', () => {
  let component: DiscardConfirmationDropdownComponent;
  let fixture: ComponentFixture<DiscardConfirmationDropdownComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [DiscardConfirmationDropdownComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DiscardConfirmationDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('inputs', () => {
    it('should have default variant of "cancel"', () => {
      expect(component.variant()).toBe('cancel');
    });

    it('should have default empty customClass', () => {
      expect(component.customClass()).toBe('');
    });

    it('should accept variant input as "back"', () => {
      fixture.componentRef.setInput('variant', 'back' as DiscardDropdownVariant);
      fixture.detectChanges();

      expect(component.variant()).toBe('back');
    });

    it('should accept customClass input', () => {
      fixture.componentRef.setInput('customClass', 'my-custom-class');

      expect(component.customClass()).toBe('my-custom-class');
    });
  });

  describe('title getter', () => {
    it('should return "Discard changes"', () => {
      expect(component.title).toBe('Discard changes');
    });
  });

  describe('message computed', () => {
    it('should return cancel message when variant is "cancel"', () => {
      expect(component.message()).toBe(
        'Are you sure you want to cancel? All entered data will be discarded.'
      );
    });

    it('should return back message when variant is "back"', () => {
      fixture.componentRef.setInput('variant', 'back' as DiscardDropdownVariant);
      fixture.detectChanges();

      expect(component.message()).toBe(
        'Are you sure you want to go back? All entered data will be discarded.'
      );
    });
  });

  describe('onKeepEditing()', () => {
    it('should emit keepEditing event', () => {
      const keepEditingSpy = jest.fn();
      component.keepEditing.subscribe(keepEditingSpy);

      component.onKeepEditing();

      expect(keepEditingSpy).toHaveBeenCalled();
    });

    it('should close dropdown when keepEditing is called', () => {
      const mockDropdown = { menuVisible: true };
      (component as unknown as { dropdown: () => unknown }).dropdown = () => mockDropdown;

      component.onKeepEditing();

      expect(mockDropdown.menuVisible).toBe(false);
    });
  });

  describe('onDiscard()', () => {
    it('should emit discard event', () => {
      const discardSpy = jest.fn();
      component.discard.subscribe(discardSpy);

      component.onDiscard();

      expect(discardSpy).toHaveBeenCalled();
    });

    it('should close dropdown when discard is called', () => {
      const mockDropdown = { menuVisible: true };
      (component as unknown as { dropdown: () => unknown }).dropdown = () => mockDropdown;

      component.onDiscard();

      expect(mockDropdown.menuVisible).toBe(false);
    });
  });

  describe('closeDropdown()', () => {
    it('should handle undefined dropdown gracefully', () => {
      (component as unknown as { dropdown: () => unknown }).dropdown = () => undefined;

      expect(() => component.onKeepEditing()).not.toThrow();
    });

    it('should handle null dropdown gracefully', () => {
      (component as unknown as { dropdown: () => unknown }).dropdown = () => null;

      expect(() => component.onDiscard()).not.toThrow();
    });
  });

  describe('template rendering', () => {
    it('should render back button template when variant is "back"', () => {
      fixture.componentRef.setInput('variant', 'back' as DiscardDropdownVariant);
      fixture.detectChanges();

      const text = fixture.nativeElement.textContent;
      expect(text).toContain('Back');
    });

    it('should render cancel button template when variant is "cancel"', () => {
      fixture.componentRef.setInput('variant', 'cancel' as DiscardDropdownVariant);
      fixture.detectChanges();

      const text = fixture.nativeElement.textContent;
      expect(text).toContain('Cancel');
    });

    it('should display title in both variants', () => {
      const text = fixture.nativeElement.textContent;
      expect(text).toContain('Discard changes');
    });
  });
});
