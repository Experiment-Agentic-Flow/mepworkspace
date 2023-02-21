import { TestBed } from '@angular/core/testing';
import { JobManagementFacade } from './job-management.facade';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { JobManagementState } from './job-management.reducer';
import * as JobManagementActions from './job-management.actions';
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

  describe('assign job import dialog', () => {
    it('should dispatch an action to open/close job import dialog', () => {
      [true, false].forEach((flag) => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleJobImportDialog(flag);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleJobImportDialog({
            flag,
          })
        );
      });
    });
  });

  describe('assign add new mfr dialog', () => {
    it('should dispatch an action to open/close add new mfr dialog', () => {
      [true, false].forEach((flag) => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleAddNewMfrDialog(flag);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleAddNewMfrDialog({
            flag,
          })
        );
      });
    });
  });

  describe('assign job config dialog', () => {
    it('should dispatch an action to open job config dialog', () => {
      const data = {
        name: 'Signify',
        flag: false,
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(JobManagementFacade);
      subject.handleJobConfigDialog(data);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        JobManagementActions.handleJobConfigDialog({
          JobConfigDialog: data,
        })
      );
    });

    it('should dispatch an action to open job config dialog', () => {
      const data = {
        name: 'Signify',
        flag: true,
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(JobManagementFacade);
      subject.handleJobConfigDialog(data);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        JobManagementActions.handleJobConfigDialog({
          JobConfigDialog: data,
        })
      );
    });
  });

  describe('assign add new header', () => {
    it('should dispatch an action to add new header', () => {
      const data = {
        id: 123,
        importedFileHeader: 'UPC',
        sampleValue: '1223',
        mappedTo: 'UPC',
        businessRule: 'Rule 1',
        notes: null,
        mapStatus: 'User Created',
        approvalStatus: false,
      };
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(JobManagementFacade);
      subject.handleAddNewHeader(data);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        JobManagementActions.addNewHeader({
          AddNewHeader: data,
        })
      );
    });
  });

  describe('assign add new header dialog', () => {
    it('should dispatch an action to open/close add new header dialog', () => {
      [true, false].forEach((flag) => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleAddNewHeaderDialog(flag);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleAddNewHeaderDialog({
            flag,
          })
        );
      });
    });
  });

  describe('assign add new property dialog', () => {
    it('should dispatch an action to open/close add new property dialog', () => {
      [true, false].forEach((flag) => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleAddNewPropertyDialog(flag);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleAddNewPropertyDialog({
            flag,
          })
        );
      });
    });
  });
  
});
