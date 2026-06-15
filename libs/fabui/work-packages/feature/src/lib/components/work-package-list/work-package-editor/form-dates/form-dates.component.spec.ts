import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from '@jest/globals';
import { WpFormDatesComponent } from './form-dates.component';

describe('WpFormDatesComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({});
    const subject = TestBed.runInInjectionContext(() => new WpFormDatesComponent());
    expect(subject).toBeTruthy();
  });
});
