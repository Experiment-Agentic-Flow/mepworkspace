import { IntegerOnlyDirective } from './integer-only.directive';
import { NgControl } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';

@Component({
  template: `<input type="text" mepIntegerOnly [(ngModel)]="value" />`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestComponent {
  value: number;
}

class MockNgControl extends NgControl {
  control = new FormControl();
  viewToModelUpdate() {}
}

describe('IntegerOnlyDirective', () => {
  let fixture: ComponentFixture<TestComponent>;
  let inputEl: HTMLInputElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [IntegerOnlyDirective, TestComponent],
      imports: [FormsModule, ReactiveFormsModule],
      providers: [{ provide: NgControl, useClass: MockNgControl }, provideZoneChangeDetection()],
    });

    fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    inputEl = fixture.nativeElement.querySelector('input');
  });

  it('should create an instance', () => {
    const directive = new IntegerOnlyDirective(new MockNgControl());
    expect(directive).toBeTruthy();
  });

  it('should allow only integer values', () => {
    inputEl.value = '123abc';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.value).toBe(123);

    inputEl.value = 'abc';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.value).toBe(0);

    inputEl.value = '456';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.value).toBe(456);
  });

  it('should set value to 0 if input is empty or non-numeric', () => {
    inputEl.value = '';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.value).toBe(0);

    inputEl.value = 'abc';
    inputEl.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.value).toBe(0);
  });
});
