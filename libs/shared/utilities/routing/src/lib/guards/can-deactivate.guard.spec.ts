import { Component } from '@angular/core';
import { TestBed, inject } from '@angular/core/testing';

import { CanComponentDeactivate, CanDeactivateGuard } from './can-deactivate.guard';

@Component({
  template: '',
  standalone: false
})
class FakeWithoutCanDeactivateComponent {}

@Component({ template: '' })
class FakeWithCanDeactivateComponent {
  canDeactivate() {
    return true;
  }
}

describe('CanDeactivateGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CanDeactivateGuard],
      declarations: [FakeWithoutCanDeactivateComponent, FakeWithCanDeactivateComponent],
    });
  });

  it('should be created', inject([CanDeactivateGuard], (guard: CanDeactivateGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should return true if the component asociated does not implement a canDeactivate method', inject(
    [CanDeactivateGuard],
    (guard: CanDeactivateGuard) => {
      const component = TestBed.createComponent(FakeWithoutCanDeactivateComponent);
      const componentAsCanComponentCanDeactivate = component.componentInstance as CanComponentDeactivate;

      const result = guard.canDeactivate(componentAsCanComponentCanDeactivate, null, null, null);

      expect(result).toBeTruthy();
    }
  ));

  it('should return true if the component asociated returns a true value on canDeactivate method', inject(
    [CanDeactivateGuard],
    (guard: CanDeactivateGuard) => {
      const component = TestBed.createComponent(FakeWithCanDeactivateComponent);

      const result = guard.canDeactivate(component.componentInstance, null, null, null);

      expect(result).toBeTruthy();
    }
  ));

  it('should return false if the component asociated returns a falsy value on canDeactivate method', inject(
    [CanDeactivateGuard],
    (guard: CanDeactivateGuard) => {
      const component = TestBed.createComponent(FakeWithCanDeactivateComponent);
      jest.spyOn(component.componentInstance, 'canDeactivate').mockReturnValue(false);

      const result = guard.canDeactivate(component.componentInstance, null, null, null);

      expect(result).toBeFalsy();
    }
  ));
});
