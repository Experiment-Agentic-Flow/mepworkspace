import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcButtonComponent } from './button.component';

describe('ModusWcButtonComponent', () => {
  let component: ModusWcButtonComponent;
  let fixture: ComponentFixture<ModusWcButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcButtonComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should render a button element', () => {
      const button = fixture.nativeElement.querySelector('button');
      expect(button).toBeTruthy();
    });
  });

  describe('Event Handling', () => {
    it('should emit buttonClick event on click', () => {
      spyOn(component.buttonClick, 'emit');
      const button = fixture.nativeElement.querySelector('button');
      button.click();
      expect(component.buttonClick.emit).toHaveBeenCalled();
    });

    it('should not emit when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      spyOn(component.buttonClick, 'emit');
      const button = fixture.nativeElement.querySelector('button');
      button.click();
      expect(component.buttonClick.emit).not.toHaveBeenCalled();
    });

    it('should handle keyboard Enter key', () => {
      spyOn(component.buttonClick, 'emit');
      const button = fixture.nativeElement.querySelector('button');
      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      button.dispatchEvent(event);
      expect(component.buttonClick.emit).toHaveBeenCalled();
    });

    it('should handle keyboard Space key', () => {
      spyOn(component.buttonClick, 'emit');
      const button = fixture.nativeElement.querySelector('button');
      const event = new KeyboardEvent('keydown', { key: ' ' });
      button.dispatchEvent(event);
      expect(component.buttonClick.emit).toHaveBeenCalled();
    });

    it('should not handle keyboard events when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      spyOn(component.buttonClick, 'emit');
      const button = fixture.nativeElement.querySelector('button');
      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      button.dispatchEvent(event);
      expect(component.buttonClick.emit).not.toHaveBeenCalled();
    });
  });

  describe('Color Variants', () => {
    const colors: Array<'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger'> = 
      ['primary', 'secondary', 'tertiary', 'success', 'warning', 'danger'];

    colors.forEach(color => {
      it(`should apply ${color} color class`, () => {
        fixture.componentRef.setInput('color', color);
        fixture.detectChanges();
        const button = fixture.nativeElement.querySelector('button');
        expect(button.classList.contains(`modus-button--${color}`)).toBe(true);
      });
    });
  });

  describe('Variant Styles', () => {
    const variants: Array<'fill' | 'outlined' | 'text' | 'borderless' | 'icon'> = 
      ['fill', 'outlined', 'text', 'borderless', 'icon'];

    variants.forEach(variant => {
      it(`should apply ${variant} variant class`, () => {
        fixture.componentRef.setInput('variant', variant);
        fixture.detectChanges();
        const button = fixture.nativeElement.querySelector('button');
        const expectedClass = variant === 'filled' ? 'modus-button--fill' : `modus-button--${variant}`;
        expect(button.classList.contains(expectedClass)).toBe(true);
      });
    });

    it('should map filled to fill variant', () => {
      fixture.componentRef.setInput('variant', 'filled');
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList.contains('modus-button--fill')).toBe(true);
    });
  });

  describe('Size Variants', () => {
    const sizes: Array<'xs' | 'sm' | 'md' | 'lg'> = ['xs', 'sm', 'md', 'lg'];

    sizes.forEach(size => {
      it(`should apply ${size} size class`, () => {
        fixture.componentRef.setInput('size', size);
        fixture.detectChanges();
        const button = fixture.nativeElement.querySelector('button');
        expect(button.classList.contains(`modus-button--${size}`)).toBe(true);
      });
    });
  });

  describe('Shape Variants', () => {
    const shapes: Array<'rectangle' | 'square' | 'circle'> = ['rectangle', 'square', 'circle'];

    shapes.forEach(shape => {
      it(`should apply ${shape} shape class`, () => {
        fixture.componentRef.setInput('shape', shape);
        fixture.detectChanges();
        const button = fixture.nativeElement.querySelector('button');
        expect(button.classList.contains(`modus-button--${shape}`)).toBe(true);
      });
    });
  });

  describe('States', () => {
    it('should apply disabled class when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList.contains('modus-button--disabled')).toBe(true);
      expect(button.disabled).toBe(true);
    });

    it('should apply pressed class when pressed', () => {
      fixture.componentRef.setInput('pressed', true);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList.contains('modus-button--pressed')).toBe(true);
      expect(button.getAttribute('aria-pressed')).toBe('true');
    });

    it('should apply full-width class when fullWidth is true', () => {
      fixture.componentRef.setInput('fullWidth', true);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList.contains('modus-button--full-width')).toBe(true);
    });

    it('should apply icon-only class when iconOnly is true', () => {
      fixture.componentRef.setInput('iconOnly', true);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList.contains('modus-button--icon-only')).toBe(true);
    });

    it('should apply icon-only class when variant is icon', () => {
      fixture.componentRef.setInput('variant', 'icon');
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList.contains('modus-button--icon-only')).toBe(true);
    });
  });

  describe('Accessibility', () => {
    it('should set aria-label when provided', () => {
      fixture.componentRef.setInput('ariaLabel', 'Test button');
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.getAttribute('aria-label')).toBe('Test button');
    });

    it('should set aria-disabled when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.getAttribute('aria-disabled')).toBe('true');
    });

    it('should set aria-pressed when pressed', () => {
      fixture.componentRef.setInput('pressed', true);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.getAttribute('aria-pressed')).toBe('true');
    });

    it('should not set aria-pressed when not pressed', () => {
      fixture.componentRef.setInput('pressed', false);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.getAttribute('aria-pressed')).toBeNull();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty ariaLabel gracefully', () => {
      fixture.componentRef.setInput('ariaLabel', '');
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.getAttribute('aria-label')).toBeNull();
    });

    it('should handle custom buttonStyle attribute', () => {
      fixture.componentRef.setInput('buttonStyle', 'custom-style');
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList.contains('modus-button--custom-style')).toBe(true);
    });

    it('should combine multiple classes correctly', () => {
      fixture.componentRef.setInput('color', 'primary');
      fixture.componentRef.setInput('variant', 'outlined');
      fixture.componentRef.setInput('size', 'lg');
      fixture.componentRef.setInput('shape', 'circle');
      fixture.componentRef.setInput('fullWidth', true);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList.contains('modus-button--primary')).toBe(true);
      expect(button.classList.contains('modus-button--outlined')).toBe(true);
      expect(button.classList.contains('modus-button--lg')).toBe(true);
      expect(button.classList.contains('modus-button--circle')).toBe(true);
      expect(button.classList.contains('modus-button--full-width')).toBe(true);
    });
  });
});
