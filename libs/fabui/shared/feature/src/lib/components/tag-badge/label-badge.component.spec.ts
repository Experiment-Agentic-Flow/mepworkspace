import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LabelBadgeComponent } from './label-badge.component';
import { ModusWcBadge } from '@trimble-oss/moduswebcomponents-angular';
import { ComponentRef, provideZoneChangeDetection } from '@angular/core';

describe('LabelBadgeComponent', () => {
  let component: LabelBadgeComponent;
  let fixture: ComponentFixture<LabelBadgeComponent>;
  let componentRef: ComponentRef<LabelBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LabelBadgeComponent, ModusWcBadge],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(LabelBadgeComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
  });

  it('should create', () => {
    componentRef.setInput('label', 'Test');
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should display the provided label', () => {
    componentRef.setInput('label', 'PDF');
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('modus-wc-badge');
    expect(badge?.textContent?.trim()).toBe('PDF');
  });

  it('should use primary color by default', () => {
    componentRef.setInput('label', 'Test');
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('modus-wc-badge');
    expect(badge?.color).toBe('primary');
  });

  it('should apply custom color when provided', () => {
    componentRef.setInput('label', 'Active');
    componentRef.setInput('color', 'success');
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('modus-wc-badge');
    expect(badge?.color).toBe('success');
  });

  it('should apply variant when provided', () => {
    componentRef.setInput('label', 'Counter');
    componentRef.setInput('variant', 'counter');
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('modus-wc-badge');
    expect(badge?.variant).toBe('counter');
  });

  it('should not set variant property when variant is undefined', () => {
    componentRef.setInput('label', 'Test');
    componentRef.setInput('variant', undefined);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('modus-wc-badge');
    expect(badge?.variant).toBeUndefined();
  });

  it('should always set size to md', () => {
    componentRef.setInput('label', 'Test');
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('modus-wc-badge');
    expect(badge?.size).toBe('md');
  });

  describe('color variants', () => {
    const colors: Array<'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary'> = [
      'success',
      'primary',
      'secondary',
      'warning',
      'danger',
      'tertiary',
    ];

    colors.forEach((color) => {
      it(`should support ${color} color`, () => {
        componentRef.setInput('label', 'Test');
        componentRef.setInput('color', color);
        fixture.detectChanges();

        const badge = fixture.nativeElement.querySelector('modus-wc-badge');
        expect(badge?.color).toBe(color);
      });
    });
  });

  describe('badge variants', () => {
    const variants: Array<string> = ['filled', 'counter', 'outlined'];

    variants.forEach((variant) => {
      it(`should support ${variant} variant`, () => {
        componentRef.setInput('label', 'Test');
        componentRef.setInput('variant', variant);
        fixture.detectChanges();

        const badge = fixture.nativeElement.querySelector('modus-wc-badge');
        expect(badge?.variant).toBe(variant);
      });
    });
  });
});
