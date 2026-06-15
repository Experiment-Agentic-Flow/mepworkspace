import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from '@jest/globals';
import { WorkPackageListPageComponent } from './work-package-list-page.component';

describe('WorkPackageListPageComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({});
    const subject = TestBed.runInInjectionContext(() => new WorkPackageListPageComponent());
    expect(subject).toBeTruthy();
  });
});
