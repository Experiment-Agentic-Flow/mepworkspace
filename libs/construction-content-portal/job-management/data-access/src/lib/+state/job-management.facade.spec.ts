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
    const cases = [
      {
        name: 'Signify',
        flag: false,
        jobConfigData: [{
          id: 1,
          importedFileHeader: "UPC",
          sampleValue: "123",
          mappedTo: "UPC Number",
          businessRule: "Rule 2",
          notes: "",
          mapStatus: "User Input",
          approvalStatus: true
        }]
      },
      {
        name: 'Eaton',
        flag: true,
        jobConfigData: [{
          id: 2,
          importedFileHeader: "GTIN",
          sampleValue: "345",
          mappedTo: "GTIN Number",
          businessRule: 'Rule 1',
          notes: "",
          mapStatus: "User Input",
          approvalStatus: false
        }]
      }
    ]
    cases.forEach((data) => {
        it('should dispatch an action to open/close job config dialog and name', () => {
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
  });

  describe('assign job transform dialog', () => {
    const cases = [
      {
        name: 'Signify',
        flag: false,
        jobTransformData: [{
          id: 1,
          derivedHeader: "Attribute Name 1 $98.45, $34.65, etc",
          derivedValue: "Attribute Value 1 Sample Values",
          derivedUOM: "Attribute UOM 1 Sample Values"
        }]
      },
      {
        name: 'Eaton',
        flag: true,
        jobTransformData: [{
          id: 1,
          derivedHeader: "Attribute Name 2 $98.45, $34.65, etc",
          derivedValue: "Attribute Value 2 Sample Values",
          derivedUOM: "Attribute UOM 2 Sample Values"
        }]
      }
    ]
    cases.forEach((data) => {
        it('should dispatch an action to open/close job config dialog and name', () => {
          const storeMock = TestBed.inject(Store);
          storeMock.dispatch = jasmine.createSpy('dispatch');
    
          const subject = TestBed.inject(JobManagementFacade);
          subject.handleJobTransformDialog(data);
    
          expect(storeMock.dispatch).toHaveBeenCalledWith(
            JobManagementActions.handleJobTransformDialog({
              JobTransformDialog: data,
            })
          );
      });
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
    const cases = [
      {
        selectedIndex: 1,
        flag: false
      },
      {
        selectedIndex: 2,
        flag: true
      }
    ]
    cases.forEach((data) => {
        it('should dispatch an action to open/close add new property dialog and selected index', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(JobManagementFacade);
        subject.handleAddNewPropertyDialog(data);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          JobManagementActions.handleAddNewPropertyDialog({
            NewPropertyDialog: data,
          })
        );
      });
    });
  });
  
});
