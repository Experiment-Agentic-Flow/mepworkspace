import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CanComponentDeactivate, canDeactivate } from './can-deactivate.guard';

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class FakeWithoutCanDeactivateComponent {}

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class FakeWithCanDeactivateComponent {
  canDeactivate() {
    return true;
  }
}

describe('canDeactivate', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FakeWithoutCanDeactivateComponent, FakeWithCanDeactivateComponent],
      providers: [provideZoneChangeDetection()],
    });
  });

  it('should return true if the component associated does not implement a canDeactivate method', async () => {
    const component = TestBed.createComponent(FakeWithoutCanDeactivateComponent);
    const componentAsCanComponentCanDeactivate = component.componentInstance as CanComponentDeactivate;

    const result = canDeactivate(componentAsCanComponentCanDeactivate, null, null, null);

    expect(result).toBeTruthy();
  });

  it('should return true if the component associated returns a true value on canDeactivate method', () => {
    const component = TestBed.createComponent(FakeWithCanDeactivateComponent);

    const result = canDeactivate(component.componentInstance, null, null, null);

    expect(result).toBeTruthy();
  });

  it('should return false if the component associated returns a falsy value on canDeactivate method', () => {
    const component = TestBed.createComponent(FakeWithCanDeactivateComponent);
    jest.spyOn(component.componentInstance, 'canDeactivate').mockReturnValue(false);

    const result = canDeactivate(component.componentInstance, null, null, null);

    expect(result).toBeFalsy();
  });
});
