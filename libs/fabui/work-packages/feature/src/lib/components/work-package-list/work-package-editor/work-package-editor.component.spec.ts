import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { WorkPackageEditorComponent } from './work-package-editor.component';

describe('WorkPackageEditorComponent', () => {
  beforeEach(() => {
    const workPackagesFacadeMock = MockService(WorkPackagesFacade, {
      createWorkPackageSuccess$: new Subject<any>().asObservable(),
      createWorkPackageFailure$: new Subject<void>().asObservable(),
      updateWorkPackageSuccess$: new Subject<any>().asObservable(),
      updateWorkPackageFailure$: new Subject<void>().asObservable(),
      createWorkPackage: jest.fn(),
      updateWorkPackage: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [{ provide: WorkPackagesFacade, useValue: workPackagesFacadeMock }],
    });
  });

  it('should create', () => {
    const subject = TestBed.runInInjectionContext(() => new WorkPackageEditorComponent());
    expect(subject).toBeTruthy();
  });
});
