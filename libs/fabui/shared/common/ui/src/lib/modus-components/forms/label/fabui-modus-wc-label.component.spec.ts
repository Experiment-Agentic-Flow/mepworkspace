jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, Input } = jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-input-label',
    standalone: true,
    template: '<ng-content />',
  })
  class ModusWcInputLabel {
    @Input() customClass?: string;
    @Input() forId?: string;
    @Input() labelText?: string;
    @Input() required = false;
    @Input() size?: string;
    @Input() subLabelText?: string;
  }

  return { ModusWcInputLabel };
});

import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FabuiModusWcLabel } from './fabui-modus-wc-label.component';

describe('FabuiModusWcLabel', () => {
  let fixture: ComponentFixture<FabuiModusWcLabel>;
  let component: FabuiModusWcLabel;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcLabel],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcLabel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // ---------------------------------------------------------------------------
  // Creation
  // ---------------------------------------------------------------------------

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ---------------------------------------------------------------------------
  // Renders wrapped component
  // ---------------------------------------------------------------------------

  it('should render modus-wc-input-label', () => {
    const el = fixture.debugElement.query(By.css('modus-wc-input-label'));

    expect(el).toBeTruthy();
  });

  // ---------------------------------------------------------------------------
  // Input pass-through
  // ---------------------------------------------------------------------------

  it('should pass all inputs to modus-wc-input-label', () => {
    fixture.componentRef.setInput('customClass', 'my-class');
    fixture.componentRef.setInput('forId', 'first-name');
    fixture.componentRef.setInput('labelText', 'First Name');
    fixture.componentRef.setInput('required', true);
    fixture.componentRef.setInput('size', 'lg');
    fixture.componentRef.setInput('subLabelText', '(optional)');
    fixture.detectChanges();

    const el = fixture.debugElement.query(By.css('modus-wc-input-label'));
    expect(el.componentInstance.customClass).toBe('my-class');
    expect(el.componentInstance.forId).toBe('first-name');
    expect(el.componentInstance.labelText).toBe('First Name');
    expect(el.componentInstance.required).toBe(true);
    expect(el.componentInstance.size).toBe('lg');
    expect(el.componentInstance.subLabelText).toBe('(optional)');
  });

  // ---------------------------------------------------------------------------
  // Default values
  // ---------------------------------------------------------------------------

  it('should default required to false', () => {
    const el = fixture.debugElement.query(By.css('modus-wc-input-label'));

    expect(el.componentInstance.required).toBe(false);
  });
});
