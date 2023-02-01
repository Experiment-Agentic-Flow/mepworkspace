import { TestBed } from '@angular/core/testing';
import * as JobManagementActions from './job-management.actions';
import { JobManagementFacade } from './job-management.facade';
import { Store } from '@ngrx/store';

import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { JobManagementState } from './job-management.reducer';

interface TestSchema {
  jobManagement: JobManagementState;
}

describe('JobManagementFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [JobManagementFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('assign point of contact popup: ', () => {
    it('should dispatch an action to open assign popup', () => {
      const flag = false;
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(JobManagementFacade);
      subject.handleJobImportDialog(flag);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
       JobManagementActions.handleJobImportDialog({
        flag
        })
      );
    });
  });

  it('should dispatch an action to close assign popup', () => {
    const flag = true;
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');

    const subject = TestBed.inject(JobManagementFacade);
    subject.handleJobImportDialog(flag);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      JobManagementActions.handleJobImportDialog({
        flag
      })
    );
  });
});