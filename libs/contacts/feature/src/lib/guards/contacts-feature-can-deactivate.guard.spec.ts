import { Component } from '@angular/core';
import { TestBed, inject } from '@angular/core/testing';

import { CanComponentDeactivate, ContactsFeatureCanDeactivateGuard } from './contacts-feature-can-deactivate.guard';

@Component({ template: '' })
class FakeWithoutCanDeactivateComponent {}

@Component({ template: '' })
class FakeWithCanDeactivateComponent {
  canDeactivate() {
    return true;
  }
}

describe('ContactsFeatureCanDeactivateGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContactsFeatureCanDeactivateGuard],
      declarations: [FakeWithoutCanDeactivateComponent, FakeWithCanDeactivateComponent]
    });
  });

  it('should be created', inject([ContactsFeatureCanDeactivateGuard], (guard: ContactsFeatureCanDeactivateGuard) => {
    expect(guard).toBeTruthy();
  }));

  it('should return true if the component asociated does not implement a canDeactivate method', inject(
    [ContactsFeatureCanDeactivateGuard],
    (guard: ContactsFeatureCanDeactivateGuard) => {
      const component = TestBed.createComponent(FakeWithoutCanDeactivateComponent);
      const componentAsCanComponentCanDeactivate = component.componentInstance as CanComponentDeactivate;

      const result = guard.canDeactivate(componentAsCanComponentCanDeactivate, null, null, null);

      expect(result).toBeTruthy();
    }
  ));

  it('should return true if the component asociated returns a true value on canDeactivate method', inject(
    [ContactsFeatureCanDeactivateGuard],
    (guard: ContactsFeatureCanDeactivateGuard) => {
      const component = TestBed.createComponent(FakeWithCanDeactivateComponent);

      const result = guard.canDeactivate(component.componentInstance, null, null, null);

      expect(result).toBeTruthy();
    }
  ));

  it('should return false if the component asociated returns a falsy value on canDeactivate method', inject(
    [ContactsFeatureCanDeactivateGuard],
    (guard: ContactsFeatureCanDeactivateGuard) => {
      const component = TestBed.createComponent(FakeWithCanDeactivateComponent);
      spyOn(component.componentInstance, 'canDeactivate').and.returnValue(false);

      const result = guard.canDeactivate(component.componentInstance, null, null, null);

      expect(result).toBeFalsy();
    }
  ));
});
