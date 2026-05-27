jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, Input } = jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: 'modus-wc-input-feedback',
    standalone: true,
    template: '',
  })
  class ModusWcInputFeedback {
    @Input() customClass?: string;
    @Input() icon?: string;
    @Input() level?: string;
    @Input() message?: string;
    @Input() size?: string;
  }

  return { ModusWcInputFeedback };
});

import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FabuiModusWcFeedback } from './fabui-modus-wc-feedback.component';

describe('FabuiModusWcFeedback', () => {
  let fixture: ComponentFixture<FabuiModusWcFeedback>;
  let component: FabuiModusWcFeedback;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [FabuiModusWcFeedback],
    }).compileComponents();

    fixture = TestBed.createComponent(FabuiModusWcFeedback);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('level', 'error');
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

  it('should render modus-wc-input-feedback', () => {
    const el = fixture.debugElement.query(By.css('modus-wc-input-feedback'));

    expect(el).toBeTruthy();
  });

  // ---------------------------------------------------------------------------
  // Input pass-through
  // ---------------------------------------------------------------------------

  it('should pass all inputs to modus-wc-input-feedback', () => {
    fixture.componentRef.setInput('customClass', 'my-class');
    fixture.componentRef.setInput('icon', 'info');
    fixture.componentRef.setInput('level', 'warning');
    fixture.componentRef.setInput('message', 'Something went wrong');
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();

    const el = fixture.debugElement.query(By.css('modus-wc-input-feedback'));
    expect(el.componentInstance.customClass).toBe('my-class');
    expect(el.componentInstance.icon).toBe('info');
    expect(el.componentInstance.level).toBe('warning');
    expect(el.componentInstance.message).toBe('Something went wrong');
    expect(el.componentInstance.size).toBe('lg');
  });

  // ---------------------------------------------------------------------------
  // Required input
  // ---------------------------------------------------------------------------

  it('should throw when level is accessed before being provided', () => {
    const unresolvedFixture = TestBed.createComponent(FabuiModusWcFeedback);

    expect(() => unresolvedFixture.componentInstance.level()).toThrow();
  });
});
