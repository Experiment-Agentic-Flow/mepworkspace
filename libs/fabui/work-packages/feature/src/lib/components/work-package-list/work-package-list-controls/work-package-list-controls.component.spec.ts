import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from '@jest/globals';
import { WorkPackageListControlsComponent } from './work-package-list-controls.component';

describe('WorkPackageListControlsComponent', () => {
  it('should create', () => {
    TestBed.configureTestingModule({
      imports: [WorkPackageListControlsComponent],
    });

    const component = TestBed.createComponent(WorkPackageListControlsComponent).componentInstance;
    expect(component).toBeTruthy();
  });
});
